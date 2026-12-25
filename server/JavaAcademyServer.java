import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class JavaAcademyServer {

    private static final int DEFAULT_PORT = 8765;
    private static final int MAX_OUTPUT_BYTES = 64 * 1024;
    private static final long RUN_TIMEOUT_SECONDS = 5;
    private static final Pattern PUBLIC_TYPE_PATTERN =
            Pattern.compile("\\bpublic\\s+(?:final\\s+|abstract\\s+|sealed\\s+|non-sealed\\s+)*(?:class|interface|record|enum)\\s+([A-Za-z_][A-Za-z0-9_]*)");
    private static final Pattern ANY_CLASS_PATTERN =
            Pattern.compile("\\b(?:class|record)\\s+([A-Za-z_][A-Za-z0-9_]*)");
    private static final Pattern MAIN_METHOD_CLASS_HINT =
            Pattern.compile("\\bclass\\s+([A-Za-z_][A-Za-z0-9_]*)\\b[^{]*\\{[^}]*\\bpublic\\s+static\\s+void\\s+main\\s*\\(");

    public static void main(String[] args) throws Exception {
        int port = DEFAULT_PORT;
        if (args.length > 0) {
            port = Integer.parseInt(args[0]);
        } else if (System.getenv("PORT") != null) {
            port = Integer.parseInt(System.getenv("PORT"));
        }

        Path baseDir = Paths.get("").toAbsolutePath();
        Path webDir = baseDir.resolve("web");
        if (!Files.isDirectory(webDir)) {
            Path alt = baseDir.getParent() != null ? baseDir.getParent().resolve("web") : null;
            if (alt != null && Files.isDirectory(alt)) {
                webDir = alt;
            }
        }
        final Path resolvedWebDir = webDir.normalize();

        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", port), 0);
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());

        server.createContext("/api/health", exchange -> {
            if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJson(exchange, 405, jsonObj(Map.of("error", "Method not allowed")));
                return;
            }
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("status", "ok");
            payload.put("runtimeVersion", System.getProperty("java.version"));
            payload.put("targetRelease", "21");
            payload.put("webDir", resolvedWebDir.toString());
            sendJson(exchange, 200, jsonObj(payload));
        });

        server.createContext("/api/run", exchange -> {
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                addCorsHeaders(exchange.getResponseHeaders());
                exchange.sendResponseHeaders(204, -1);
                exchange.close();
                return;
            }
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJson(exchange, 405, jsonObj(Map.of("error", "Method not allowed")));
                return;
            }
            try {
                String body = readStreamLimited(exchange.getRequestBody(), 512 * 1024);
                Object parsed = JsonParser.parse(body);
                if (!(parsed instanceof Map<?, ?> req)) {
                    sendJson(exchange, 400, jsonObj(Map.of("error", "Expected JSON object")));
                    return;
                }
                String code = asString(req.get("code"), "");
                String stdin = asString(req.get("stdin"), "");
                String harnessCode = asString(req.get("testHarness"), "");
                List<?> rawTests = req.get("testCases") instanceof List<?> list ? list : List.of();

                if (code.isBlank()) {
                    sendJson(exchange, 400, jsonObj(Map.of("error", "Code cannot be empty")));
                    return;
                }

                Map<String, Object> result = executeJava21(code, stdin, rawTests, harnessCode);
                sendJson(exchange, 200, jsonObj(result));
            } catch (Exception e) {
                Map<String, Object> err = new LinkedHashMap<>();
                err.put("compiled", false);
                err.put("success", false);
                err.put("compileError", "Server error: " + e.getMessage());
                err.put("stdout", "");
                err.put("stderr", "");
                err.put("exitCode", -1);
                sendJson(exchange, 500, jsonObj(err));
            }
        });

        server.createContext("/", exchange -> {
            if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendText(exchange, 405, "Method Not Allowed", "text/plain");
                return;
            }
            String reqPath = exchange.getRequestURI().getPath();
            if ("/".equals(reqPath)) {
                reqPath = "/index.html";
            }
            Path target = resolvedWebDir.resolve(reqPath.substring(1)).normalize();
            if (!target.startsWith(resolvedWebDir) || !Files.exists(target) || Files.isDirectory(target)) {
                sendText(exchange, 404, "Not Found: " + reqPath, "text/plain");
                return;
            }
            byte[] bytes = Files.readAllBytes(target);
            Headers headers = exchange.getResponseHeaders();
            headers.set("Content-Type", contentTypeFor(target.getFileName().toString()));
            headers.set("Cache-Control", "no-store");
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        });

        server.start();
        System.out.println("Java 21 Academy Server running at http://127.0.0.1:" + port);
        System.out.println("Serving static files from: " + resolvedWebDir);
    }

    private static Map<String, Object> executeJava21(
            String code,
            String stdin,
            List<?> rawTests,
            String harnessCode
    ) throws IOException, InterruptedException {
        Path tempDir = Files.createTempDirectory("java21run-");
        Map<String, Object> response = new LinkedHashMap<>();
        try {
            String primaryFileName = detectFileName(code);
            Path userFile = tempDir.resolve(primaryFileName);
            Files.writeString(userFile, code, StandardCharsets.UTF_8);

            List<String> filesToCompile = new ArrayList<>();
            filesToCompile.add(primaryFileName);

            boolean hasHarness = !harnessCode.isBlank();
            if (hasHarness) {
                Files.writeString(tempDir.resolve("AcademyTestRunner.java"), harnessCode, StandardCharsets.UTF_8);
                filesToCompile.add("AcademyTestRunner.java");
            }

            List<String> compileCmd = new ArrayList<>();
            compileCmd.add("javac");
            compileCmd.add("--release");
            compileCmd.add("21");
            compileCmd.add("-encoding");
            compileCmd.add("UTF-8");
            compileCmd.add("-d");
            compileCmd.add(tempDir.toString());
            compileCmd.addAll(filesToCompile);

            long compileStart = System.nanoTime();
            ProcessResult compileRes = runProcess(compileCmd, tempDir, "", 10);
            long compileMs = (System.nanoTime() - compileStart) / 1_000_000;

            if (compileRes.exitCode != 0) {
                String cleanErr = sanitizePaths(compileRes.stderr + compileRes.stdout, tempDir);
                response.put("compiled", false);
                response.put("success", false);
                response.put("compileError", cleanErr.trim());
                response.put("stdout", "");
                response.put("stderr", cleanErr.trim());
                response.put("exitCode", compileRes.exitCode);
                response.put("durationMs", compileMs);
                response.put("testResults", List.of());
                return response;
            }

            response.put("compiled", true);
            response.put("compileError", "");

            if (hasHarness) {
                long runStart = System.nanoTime();
                ProcessResult runRes = runProcess(
                        List.of("java", "-Xmx128m", "-Dfile.encoding=UTF-8", "-cp", tempDir.toString(), "AcademyTestRunner"),
                        tempDir,
                        stdin,
                        RUN_TIMEOUT_SECONDS
                );
                long runMs = (System.nanoTime() - runStart) / 1_000_000;
                List<Map<String, Object>> parsedResults = parseHarnessOutput(runRes.stdout);
                boolean allPassed = !parsedResults.isEmpty() && parsedResults.stream()
                        .allMatch(r -> Boolean.TRUE.equals(r.get("passed"))) && runRes.exitCode == 0 && !runRes.timedOut;

                response.put("success", allPassed);
                response.put("stdout", runRes.stdout);
                response.put("stderr", sanitizePaths(runRes.stderr, tempDir));
                response.put("exitCode", runRes.exitCode);
                response.put("timedOut", runRes.timedOut);
                response.put("durationMs", runMs);
                response.put("testResults", parsedResults);
                return response;
            }

            String mainClass = detectMainClass(code, primaryFileName);

            if (!rawTests.isEmpty()) {
                List<Map<String, Object>> testResults = new ArrayList<>();
                boolean allPassed = true;
                long totalMs = 0;
                String lastStdout = "";
                String lastStderr = "";
                int lastExit = 0;

                for (int i = 0; i < rawTests.size(); i++) {
                    Object item = rawTests.get(i);
                    if (!(item instanceof Map<?, ?> tc)) continue;
                    String tcName = asString(tc.get("name"), "Test " + (i + 1));
                    String tcStdin = asString(tc.get("stdin"), "");
                    String expected = asString(tc.get("expectedOutput"), "");
                    String matchMode = asString(tc.get("matchMode"), "trimmed");

                    long tStart = System.nanoTime();
                    ProcessResult runRes = runProcess(
                            List.of("java", "-Xmx128m", "-Dfile.encoding=UTF-8", "-cp", tempDir.toString(), mainClass),
                            tempDir,
                            tcStdin,
                            RUN_TIMEOUT_SECONDS
                    );
                    totalMs += (System.nanoTime() - tStart) / 1_000_000;
                    lastStdout = runRes.stdout;
                    lastStderr = sanitizePaths(runRes.stderr, tempDir);
                    lastExit = runRes.exitCode;

                    boolean passed = !runRes.timedOut && runRes.exitCode == 0
                            && matchesOutput(runRes.stdout, expected, matchMode);
                    if (!passed) {
                        allPassed = false;
                    }

                    Map<String, Object> tr = new LinkedHashMap<>();
                    tr.put("name", tcName);
                    tr.put("passed", passed);
                    tr.put("stdin", tcStdin);
                    tr.put("expected", expected);
                    tr.put("actual", runRes.timedOut ? "[Timed out after " + RUN_TIMEOUT_SECONDS + "s]" : runRes.stdout);
                    tr.put("stderr", lastStderr);
                    testResults.add(tr);
                }

                response.put("success", allPassed);
                response.put("stdout", lastStdout);
                response.put("stderr", lastStderr);
                response.put("exitCode", lastExit);
                response.put("durationMs", totalMs);
                response.put("testResults", testResults);
                return response;
            }

            long runStart = System.nanoTime();
            ProcessResult runRes = runProcess(
                    List.of("java", "-Xmx128m", "-Dfile.encoding=UTF-8", "-cp", tempDir.toString(), mainClass),
                    tempDir,
                    stdin,
                    RUN_TIMEOUT_SECONDS
            );
            long runMs = (System.nanoTime() - runStart) / 1_000_000;

            String stderrClean = sanitizePaths(runRes.stderr, tempDir);
            if (runRes.timedOut) {
                stderrClean = (stderrClean.isEmpty() ? "" : stderrClean + "\n")
                        + "Execution timed out after " + RUN_TIMEOUT_SECONDS + " seconds (check for infinite loops or waiting for missing Scanner input).";
            }

            response.put("success", !runRes.timedOut && runRes.exitCode == 0);
            response.put("stdout", runRes.stdout);
            response.put("stderr", stderrClean);
            response.put("exitCode", runRes.exitCode);
            response.put("timedOut", runRes.timedOut);
            response.put("durationMs", runMs);
            response.put("testResults", List.of());
            return response;
        } finally {
            deleteRecursively(tempDir);
        }
    }

    private static List<Map<String, Object>> parseHarnessOutput(String stdout) {
        List<Map<String, Object>> results = new ArrayList<>();
        String[] lines = stdout.replace("\r\n", "\n").split("\n");
        for (String line : lines) {
            if (line.startsWith("__TEST__|")) {
                String[] parts = line.split("\\|", 5);
                if (parts.length >= 5) {
                    Map<String, Object> tr = new LinkedHashMap<>();
                    tr.put("name", unescapePipe(parts[1]));
                    tr.put("passed", "PASS".equals(parts[2]));
                    tr.put("expected", unescapePipe(parts[3]));
                    tr.put("actual", unescapePipe(parts[4]));
                    tr.put("stdin", "");
                    tr.put("stderr", "");
                    results.add(tr);
                }
            }
        }
        return results;
    }

    private static String unescapePipe(String s) {
        return s.replace("\\n", "\n").replace("\\|", "|");
    }

    private static boolean matchesOutput(String actual, String expected, String matchMode) {
        String normActual = actual.replace("\r\n", "\n");
        String normExpected = expected.replace("\r\n", "\n");
        return switch (matchMode) {
            case "exact" -> normActual.equals(normExpected);
            case "contains" -> normActual.contains(normExpected.trim());
            default -> normalizeTrimmedLines(normActual).equals(normalizeTrimmedLines(normExpected));
        };
    }

    private static String normalizeTrimmedLines(String text) {
        String[] lines = text.trim().split("\n");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < lines.length; i++) {
            if (i > 0) sb.append('\n');
            sb.append(lines[i].stripTrailing());
        }
        return sb.toString();
    }

    private static String detectFileName(String code) {
        String stripped = stripCommentsAndStrings(code);
        Matcher m = PUBLIC_TYPE_PATTERN.matcher(stripped);
        if (m.find()) {
            return m.group(1) + ".java";
        }
        return "Main.java";
    }

    private static String detectMainClass(String code, String fileName) {
        String stripped = stripCommentsAndStrings(code);
        Matcher m = MAIN_METHOD_CLASS_HINT.matcher(stripped);
        if (m.find()) {
            return m.group(1);
        }
        Matcher pub = PUBLIC_TYPE_PATTERN.matcher(stripped);
        if (pub.find()) {
            return pub.group(1);
        }
        Matcher any = ANY_CLASS_PATTERN.matcher(stripped);
        if (any.find()) {
            return any.group(1);
        }
        return fileName.endsWith(".java") ? fileName.substring(0, fileName.length() - 5) : "Main";
    }

    private static String stripCommentsAndStrings(String src) {
        StringBuilder out = new StringBuilder(src.length());
        int n = src.length();
        int i = 0;
        while (i < n) {
            char c = src.charAt(i);
            if (c == '/' && i + 1 < n && src.charAt(i + 1) == '/') {
                i += 2;
                while (i < n && src.charAt(i) != '\n') i++;
            } else if (c == '/' && i + 1 < n && src.charAt(i + 1) == '*') {
                i += 2;
                while (i + 1 < n && !(src.charAt(i) == '*' && src.charAt(i + 1) == '/')) i++;
                i += 2;
            } else if (c == '"' && i + 2 < n && src.charAt(i + 1) == '"' && src.charAt(i + 2) == '"') {
                i += 3;
                while (i + 2 < n && !(src.charAt(i) == '"' && src.charAt(i + 1) == '"' && src.charAt(i + 2) == '"')) {
                    if (src.charAt(i) == '\\') i++;
                    i++;
                }
                i += 3;
                out.append("\"\"");
            } else if (c == '"') {
                i++;
                while (i < n && src.charAt(i) != '"') {
                    if (src.charAt(i) == '\\') i++;
                    i++;
                }
                i++;
                out.append("\"\"");
            } else if (c == '\'') {
                i++;
                while (i < n && src.charAt(i) != '\'') {
                    if (src.charAt(i) == '\\') i++;
                    i++;
                }
                i++;
                out.append("''");
            } else {
                out.append(c);
                i++;
            }
        }
        return out.toString();
    }

    private static String sanitizePaths(String text, Path tempDir) {
        if (text == null) return "";
        String prefix1 = tempDir.toString() + java.io.File.separator;
        String prefix2 = tempDir.toString().replace('\\', '/') + "/";
        return text.replace(prefix1, "").replace(prefix2, "");
    }

    private record ProcessResult(int exitCode, String stdout, String stderr, boolean timedOut) {}

    private static ProcessResult runProcess(List<String> cmd, Path workDir, String stdin, long timeoutSeconds)
            throws IOException, InterruptedException {
        ProcessBuilder pb = new ProcessBuilder(cmd);
        pb.directory(workDir.toFile());
        Process proc = pb.start();

        try (OutputStream os = proc.getOutputStream()) {
            if (stdin != null && !stdin.isEmpty()) {
                os.write(stdin.getBytes(StandardCharsets.UTF_8));
            }
            os.flush();
        } catch (IOException ignored) {
        }

        ByteArrayOutputStream outBuf = new ByteArrayOutputStream();
        ByteArrayOutputStream errBuf = new ByteArrayOutputStream();

        Thread outReader = Thread.ofVirtual().start(() -> copyLimited(proc.getInputStream(), outBuf));
        Thread errReader = Thread.ofVirtual().start(() -> copyLimited(proc.getErrorStream(), errBuf));

        boolean finished = proc.waitFor(timeoutSeconds, TimeUnit.SECONDS);
        boolean timedOut = !finished;
        if (timedOut) {
            proc.descendants().forEach(ProcessHandle::destroyForcibly);
            proc.destroyForcibly();
            proc.waitFor(1, TimeUnit.SECONDS);
        }

        outReader.join(1000);
        errReader.join(1000);

        int exit = timedOut ? -1 : proc.exitValue();
        return new ProcessResult(
                exit,
                outBuf.toString(StandardCharsets.UTF_8),
                errBuf.toString(StandardCharsets.UTF_8),
                timedOut
        );
    }

    private static void copyLimited(InputStream is, ByteArrayOutputStream out) {
        byte[] buf = new byte[4096];
        int total = 0;
        try {
            int r;
            while ((r = is.read(buf)) != -1) {
                if (total < MAX_OUTPUT_BYTES) {
                    int toWrite = Math.min(r, MAX_OUTPUT_BYTES - total);
                    out.write(buf, 0, toWrite);
                    total += toWrite;
                }
            }
        } catch (IOException ignored) {
        }
    }

    private static void deleteRecursively(Path dir) {
        try (var stream = Files.walk(dir)) {
            stream.sorted(Comparator.reverseOrder()).forEach(p -> {
                try {
                    Files.deleteIfExists(p);
                } catch (IOException ignored) {
                }
            });
        } catch (IOException ignored) {
        }
    }

    private static String readStreamLimited(InputStream is, int maxBytes) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[4096];
        int total = 0;
        int r;
        while ((r = is.read(buf)) != -1) {
            total += r;
            if (total > maxBytes) {
                throw new IOException("Request body too large");
            }
            out.write(buf, 0, r);
        }
        return out.toString(StandardCharsets.UTF_8);
    }

    private static String contentTypeFor(String name) {
        String lower = name.toLowerCase();
        if (lower.endsWith(".html")) return "text/html; charset=utf-8";
        if (lower.endsWith(".css")) return "text/css; charset=utf-8";
        if (lower.endsWith(".js")) return "application/javascript; charset=utf-8";
        if (lower.endsWith(".json")) return "application/json; charset=utf-8";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".png")) return "image/png";
        return "application/octet-stream";
    }

    private static void addCorsHeaders(Headers h) {
        h.set("Access-Control-Allow-Origin", "*");
        h.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        h.set("Access-Control-Allow-Headers", "Content-Type");
    }

    private static void sendJson(HttpExchange exchange, int status, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        addCorsHeaders(exchange.getResponseHeaders());
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static void sendText(HttpExchange exchange, int status, String text, String contentType) throws IOException {
        byte[] bytes = text.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", contentType + "; charset=utf-8");
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static String asString(Object obj, String fallback) {
        return obj == null ? fallback : String.valueOf(obj);
    }

    // --- Minimal JSON Serializer & Parser ---

    private static String jsonObj(Map<String, ?> map) {
        StringBuilder sb = new StringBuilder("{");
        boolean first = true;
        for (var entry : map.entrySet()) {
            if (!first) sb.append(',');
            first = false;
            sb.append(jsonStr(entry.getKey())).append(':').append(jsonVal(entry.getValue()));
        }
        sb.append('}');
        return sb.toString();
    }

    private static String jsonVal(Object val) {
        if (val == null) return "null";
        if (val instanceof Boolean || val instanceof Number) return val.toString();
        if (val instanceof Map<?, ?> m) {
            Map<String, Object> strMap = new LinkedHashMap<>();
            for (var e : m.entrySet()) strMap.put(String.valueOf(e.getKey()), e.getValue());
            return jsonObj(strMap);
        }
        if (val instanceof List<?> list) {
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < list.size(); i++) {
                if (i > 0) sb.append(',');
                sb.append(jsonVal(list.get(i)));
            }
            sb.append(']');
            return sb.toString();
        }
        return jsonStr(String.valueOf(val));
    }

    private static String jsonStr(String s) {
        StringBuilder sb = new StringBuilder("\"");
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            switch (c) {
                case '"' -> sb.append("\\\"");
                case '\\' -> sb.append("\\\\");
                case '\b' -> sb.append("\\b");
                case '\f' -> sb.append("\\f");
                case '\n' -> sb.append("\\n");
                case '\r' -> sb.append("\\r");
                case '\t' -> sb.append("\\t");
                default -> {
                    if (c < 0x20) {
                        sb.append(String.format("\\u%04x", (int) c));
                    } else {
                        sb.append(c);
                    }
                }
            }
        }
        sb.append('"');
        return sb.toString();
    }

    private static final class JsonParser {
        private final String s;
        private int pos;

        private JsonParser(String s) {
            this.s = s;
        }

        static Object parse(String s) {
            JsonParser p = new JsonParser(s);
            Object v = p.readValue();
            p.skipWs();
            return v;
        }

        private Object readValue() {
            skipWs();
            if (pos >= s.length()) throw new IllegalArgumentException("Unexpected end of JSON");
            char c = s.charAt(pos);
            return switch (c) {
                case '{' -> readObject();
                case '[' -> readArray();
                case '"' -> readString();
                case 't', 'f' -> readBoolean();
                case 'n' -> readNull();
                default -> readNumber();
            };
        }

        private Map<String, Object> readObject() {
            Map<String, Object> map = new LinkedHashMap<>();
            pos++; // '{'
            skipWs();
            if (pos < s.length() && s.charAt(pos) == '}') {
                pos++;
                return map;
            }
            while (pos < s.length()) {
                skipWs();
                String key = readString();
                skipWs();
                expect(':');
                Object val = readValue();
                map.put(key, val);
                skipWs();
                if (pos < s.length() && s.charAt(pos) == ',') {
                    pos++;
                } else {
                    expect('}');
                    break;
                }
            }
            return map;
        }

        private List<Object> readArray() {
            List<Object> list = new ArrayList<>();
            pos++; // '['
            skipWs();
            if (pos < s.length() && s.charAt(pos) == ']') {
                pos++;
                return list;
            }
            while (pos < s.length()) {
                list.add(readValue());
                skipWs();
                if (pos < s.length() && s.charAt(pos) == ',') {
                    pos++;
                } else {
                    expect(']');
                    break;
                }
            }
            return list;
        }

        private String readString() {
            expect('"');
            StringBuilder sb = new StringBuilder();
            while (pos < s.length()) {
                char c = s.charAt(pos++);
                if (c == '"') return sb.toString();
                if (c == '\\') {
                    if (pos >= s.length()) throw new IllegalArgumentException("Bad escape");
                    char esc = s.charAt(pos++);
                    switch (esc) {
                        case '"', '\\', '/' -> sb.append(esc);
                        case 'b' -> sb.append('\b');
                        case 'f' -> sb.append('\f');
                        case 'n' -> sb.append('\n');
                        case 'r' -> sb.append('\r');
                        case 't' -> sb.append('\t');
                        case 'u' -> {
                            String hex = s.substring(pos, pos + 4);
                            sb.append((char) Integer.parseInt(hex, 16));
                            pos += 4;
                        }
                        default -> throw new IllegalArgumentException("Invalid escape: \\" + esc);
                    }
                } else {
                    sb.append(c);
                }
            }
            throw new IllegalArgumentException("Unterminated string");
        }

        private Boolean readBoolean() {
            if (s.startsWith("true", pos)) {
                pos += 4;
                return Boolean.TRUE;
            }
            if (s.startsWith("false", pos)) {
                pos += 5;
                return Boolean.FALSE;
            }
            throw new IllegalArgumentException("Invalid boolean");
        }

        private Object readNull() {
            if (s.startsWith("null", pos)) {
                pos += 4;
                return null;
            }
            throw new IllegalArgumentException("Invalid null");
        }

        private Number readNumber() {
            int start = pos;
            while (pos < s.length()) {
                char c = s.charAt(pos);
                if ((c >= '0' && c <= '9') || c == '-' || c == '+' || c == '.' || c == 'e' || c == 'E') {
                    pos++;
                } else {
                    break;
                }
            }
            String num = s.substring(start, pos);
            if (num.contains(".") || num.contains("e") || num.contains("E")) {
                return Double.parseDouble(num);
            }
            return Long.parseLong(num);
        }

        private void skipWs() {
            while (pos < s.length() && Character.isWhitespace(s.charAt(pos))) pos++;
        }

        private void expect(char expected) {
            if (pos >= s.length() || s.charAt(pos) != expected) {
                throw new IllegalArgumentException("Expected '" + expected + "' at pos " + pos);
            }
            pos++;
        }
    }
}
