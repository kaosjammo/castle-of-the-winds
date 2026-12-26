package games.kaosjammo.lastbeacon;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "Beacon")
public class Beacon extends Plugin {
    @PluginMethod
    public void exportSave(PluginCall call) {
        if (call.getString("json", "").isEmpty()) {
            call.reject("Missing backup data.");
            return;
        }
        MainActivity activity = (MainActivity) getActivity();
        activity.runOnUiThread(() -> activity.chooseDestination(call));
    }

    @Override
    protected void handleOnPause() {
        bridge.triggerWindowJSEvent("beaconpause");
    }
}
