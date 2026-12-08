package com.naengteol.chef;

import android.app.Activity;
import android.provider.MediaStore;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import androidx.core.content.FileProvider;
import java.io.File;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.webkit.JavascriptInterface;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebSettingsCompat;
import androidx.webkit.WebViewFeature;

public class MainActivity extends Activity {
    private WebView web;
    private static final int REQ_FILE = 42;
    private ValueCallback<Uri[]> fileCb;
    private Uri camUri;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // assets/ 폴더를 https 주소로 제공 → localStorage·클립보드가 정상 동작
        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();
        web = new WebView(this);
        WebSettings s = web.getSettings();
        if (WebViewFeature.isFeatureSupported(WebViewFeature.ALGORITHMIC_DARKENING)) WebSettingsCompat.setAlgorithmicDarkeningAllowed(s, false);
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if ("appassets.androidplatform.net".equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {}
                return true;   // 외부 주소(Claude 등)는 브라우저/앱으로 열기
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return loader.shouldInterceptRequest(r.getUrl());
            }
        });
        // 웹 화면에서 "복사한 내용으로 채우기"를 누를 때 폰 클립보드를 읽어 줌
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface
            public void share(String text) {
                runOnUiThread(() -> {
                    try {
                        Intent send = new Intent(Intent.ACTION_SEND);
                        send.setType("text/plain");
                        send.putExtra(Intent.EXTRA_TEXT, text == null ? "" : text);
                        startActivity(Intent.createChooser(send, "초대 보내기"));
                    } catch (Exception ignored) {}
                });
            }

            // 스티커·컬렉션 이미지 저장: 안드로이드 10 이상은 사진첩(Pictures/NaengteolChef), 그 아래는 공유 창
            @JavascriptInterface
            public String saveImage(String b64, String name) {
                try {
                    byte[] bytes = android.util.Base64.decode(b64, android.util.Base64.DEFAULT);
                    String base = (name == null || name.isEmpty()) ? "sticker" : name.replaceAll("[^0-9A-Za-z\uAC00-\uD7A3_-]", "_");
                    String fn = base + "_" + System.currentTimeMillis() + ".png";
                    if (android.os.Build.VERSION.SDK_INT >= 29) {
                        android.content.ContentValues cv = new android.content.ContentValues();
                        cv.put(MediaStore.Images.Media.DISPLAY_NAME, fn);
                        cv.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
                        cv.put(MediaStore.Images.Media.RELATIVE_PATH, android.os.Environment.DIRECTORY_PICTURES + "/NaengteolChef");
                        Uri saved = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
                        if (saved != null) {
                            try (java.io.OutputStream os = getContentResolver().openOutputStream(saved)) {
                                if (os != null) { os.write(bytes); return "saved"; }
                            }
                        }
                    }
                    File dir = new File(getCacheDir(), "photos");
                    dir.mkdirs();
                    File f = new File(dir, fn);
                    try (java.io.FileOutputStream os = new java.io.FileOutputStream(f)) { os.write(bytes); }
                    final Uri share = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", f);
                    runOnUiThread(() -> {
                        try {
                            Intent send = new Intent(Intent.ACTION_SEND);
                            send.setType("image/png");
                            send.putExtra(Intent.EXTRA_STREAM, share);
                            send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            startActivity(Intent.createChooser(send, "이미지 저장·보내기"));
                        } catch (Exception ignored) {}
                    });
                    return "shared";
                } catch (Exception e) {
                    return "";
                }
            }

            // 인스타 요리계정 피드(RSS·JSON) 읽기: 웹에서 막히는(CORS) 주소를 앱이 대신 받아서 돌려줘요 (https만)
            @JavascriptInterface
            public void fetchText(final String id, final String url) {
                new Thread(() -> {
                    String out = "";
                    boolean ok = false;
                    java.net.HttpURLConnection c = null;
                    try {
                        if (url == null || !url.startsWith("https://")) throw new Exception("https 주소만 읽을 수 있어요");
                        c = (java.net.HttpURLConnection) new java.net.URL(url).openConnection();
                        c.setConnectTimeout(10000);
                        c.setReadTimeout(12000);
                        c.setInstanceFollowRedirects(true);
                        c.setRequestProperty("Accept", "application/rss+xml, application/atom+xml, application/feed+json, application/json, text/xml, */*");
                        int code = c.getResponseCode();
                        if (code < 200 || code >= 300) throw new Exception("HTTP " + code);
                        java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream();
                        try (java.io.InputStream in = c.getInputStream()) {
                            byte[] buf = new byte[8192];
                            int n, total = 0;
                            while ((n = in.read(buf)) > 0) {
                                total += n;
                                if (total > 2000000) throw new Exception("피드가 너무 커요");
                                bo.write(buf, 0, n);
                            }
                        }
                        out = bo.toString("UTF-8");
                        ok = true;
                    } catch (Exception e) {
                        out = String.valueOf(e.getMessage());
                    } finally {
                        if (c != null) c.disconnect();
                    }
                    final String js = "window.__bridgeFetch&&window.__bridgeFetch(" + org.json.JSONObject.quote(id == null ? "" : id) + "," + ok + "," + org.json.JSONObject.quote(out) + ")";
                    runOnUiThread(() -> web.evaluateJavascript(js, null));
                }).start();
            }

            @JavascriptInterface
            public String readClipboard() {
                final String[] out = {""};
                final java.util.concurrent.CountDownLatch done = new java.util.concurrent.CountDownLatch(1);
                runOnUiThread(() -> {
                    try {
                        ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                        ClipData c = cm.getPrimaryClip();
                        if (c != null && c.getItemCount() > 0) {
                            CharSequence t = c.getItemAt(0).coerceToText(MainActivity.this);
                            if (t != null) out[0] = t.toString();
                        }
                    } catch (Exception ignored) {}
                    done.countDown();
                });
                try { done.await(2, java.util.concurrent.TimeUnit.SECONDS); } catch (InterruptedException ignored) {}
                return out[0];
            }
        }, "FridgeBridge");
        // 사진 선택: 카메라로 찍기 + 갤러리에서 고르기
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                camUri = null;
                Intent chooser = Intent.createChooser(p.createIntent(), "사진 선택");
                try {
                    File dir = new File(getCacheDir(), "photos");
                    dir.mkdirs();
                    File f = File.createTempFile("cap", ".jpg", dir);
                    camUri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", f);
                    Intent cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                    cam.putExtra(MediaStore.EXTRA_OUTPUT, camUri);
                    cam.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    chooser.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{cam});
                } catch (Exception ignored) { camUri = null; }
                try { startActivityForResult(chooser, REQ_FILE); }
                catch (Exception e) { fileCb = null; return false; }
                return true;
            }
        });
        setContentView(web);
        String shared = sharedText(getIntent());
        if (savedInstanceState != null && shared == null) web.restoreState(savedInstanceState);
        else web.loadUrl("https://appassets.androidplatform.net/index.html" + (shared != null ? "?share_text=" + Uri.encode(shared) : ""));
    }

    // 다른 앱(인스타·유튜브 등)의 「공유」로 받은 글·링크
    private static String sharedText(Intent it) {
        if (it == null || !Intent.ACTION_SEND.equals(it.getAction())) return null;
        String t = it.getStringExtra(Intent.EXTRA_TEXT), sub = it.getStringExtra(Intent.EXTRA_SUBJECT);
        String all = ((sub != null ? sub + "\n" : "") + (t != null ? t : "")).trim();
        return all.isEmpty() ? null : all;
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        final String shared = sharedText(intent);
        if (shared != null && web != null) web.evaluateJavascript("window.igShareIn&&igShareIn(" + org.json.JSONObject.quote(shared) + ")", null);
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req != REQ_FILE) { super.onActivityResult(req, res, data); return; }
        if (fileCb == null) return;
        Uri[] out = null;
        if (res == RESULT_OK) {
            if (data != null && (data.getData() != null || data.getClipData() != null))
                out = WebChromeClient.FileChooserParams.parseResult(res, data);
            else if (camUri != null) out = new Uri[]{camUri};
        }
        fileCb.onReceiveValue(out);
        fileCb = null;
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
}
