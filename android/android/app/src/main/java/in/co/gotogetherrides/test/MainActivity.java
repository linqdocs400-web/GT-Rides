package in.co.gotogetherrides.test;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import androidx.activity.OnBackPressedCallback;
import androidx.core.graphics.Insets;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private volatile float top = 0;
    private volatile float bottom = 0;

    @Override
    protected void onCreate(Bundle state) {
        SplashScreen.installSplashScreen(this);
        super.onCreate(state);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);

        final WebView web = getBridge().getWebView();
        final float density = getResources().getDisplayMetrics().density;
        web.addJavascriptInterface(new Phone(), "Phone");

        // The page draws behind the system bars and gets their sizes; the keyboard pushes it up.
        final View root = findViewById(android.R.id.content);
        ViewCompat.setOnApplyWindowInsetsListener(root, (v, insets) -> {
            Insets bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            int keyboard = insets.getInsets(WindowInsetsCompat.Type.ime()).bottom;
            v.setPadding(bars.left, 0, bars.right, keyboard);
            top = bars.top / density;
            bottom = keyboard > 0 ? 0 : bars.bottom / density;
            web.evaluateJavascript("(function(s){s.setProperty('--st','" + top + "px');s.setProperty('--sb','" + bottom + "px')})(document.documentElement.style)", null);
            return WindowInsetsCompat.CONSUMED;
        });
        ViewCompat.requestApplyInsets(root);

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                web.evaluateJavascript("window.__back?window.__back():false", done -> {
                    if (!"true".equals(done)) moveTaskToBack(true);
                });
            }
        });
    }

    private class Phone {
        @JavascriptInterface
        public float top() { return top; }

        @JavascriptInterface
        public float bottom() { return bottom; }

        @JavascriptInterface
        public void dark(final boolean on) {
            runOnUiThread(() -> {
                WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
                bars.setAppearanceLightStatusBars(!on);
                bars.setAppearanceLightNavigationBars(!on);
            });
        }

        @JavascriptInterface
        public void share(String text) {
            Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
            startActivity(Intent.createChooser(send, null));
        }
    }
}
