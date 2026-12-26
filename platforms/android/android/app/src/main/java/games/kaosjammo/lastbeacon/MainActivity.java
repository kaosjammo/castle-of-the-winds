package games.kaosjammo.lastbeacon;

import android.net.Uri;
import android.os.Bundle;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.JSObject;
import com.getcapacitor.PluginCall;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends BridgeActivity {
    public interface Games {
        void register(MainActivity activity);
    }

    // Keep the payload out of Android's size-limited activity state bundle.
    private PluginCall pending;
    private final ActivityResultLauncher<String> createSave =
        registerForActivityResult(new ActivityResultContracts.CreateDocument("application/json"), this::writeSave);

    @Override
    protected void onCreate(Bundle state) {
        registerPlugin(Beacon.class);
        if (getApplication() instanceof Games games) games.register(this);
        super.onCreate(state);
        if (bridge == null) return;
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                bridge.getWebView().evaluateJavascript("window.handleBeaconBack?.() === true", result -> {
                    if (!"true".equals(result)) moveTaskToBack(true);
                });
            }
        });
    }

    void chooseDestination(PluginCall call) {
        if (pending != null) {
            call.reject("Finish saving the current backup first.");
            return;
        }
        pending = call;
        try {
            createSave.launch(call.getString("filename", "last-beacon.json"));
        } catch (RuntimeException e) {
            pending = null;
            call.reject("Could not open the document picker.", e);
        }
    }

    private void writeSave(Uri uri) {
        PluginCall call = pending;
        pending = null;
        if (call == null) return; // Android recreated the process during file selection.
        if (uri == null) {
            call.resolve(new JSObject().put("saved", false));
            return;
        }
        if (!"content".equals(uri.getScheme())) {
            call.reject("Unsupported backup destination.");
            return;
        }
        bridge.execute(() -> {
            try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                if (out == null) throw new IOException("No document stream");
                out.write(call.getString("json", "").getBytes(StandardCharsets.UTF_8));
            } catch (IOException | RuntimeException e) {
                call.reject("Could not write the backup.", e);
                return;
            }
            call.resolve(new JSObject().put("saved", true));
        });
    }
}
