package games.kaosjammo.lastbeacon;

import android.app.Activity;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.games.PlayGames;

@CapacitorPlugin(name = "BeaconGames")
public class BeaconGames extends Plugin {
    @PluginMethod
    public void unlock(PluginCall call) {
        int res = switch (call.getString("name", "")) {
            case "FIRST_KILL" -> R.string.ach_first_kill;
            case "HIGH_TOR" -> R.string.ach_high_tor;
            case "STORMGATE" -> R.string.ach_stormgate;
            case "LIGHT_THE_BEACON" -> R.string.ach_light_the_beacon;
            case "DAILY_VICTORY" -> R.string.ach_daily_victory;
            default -> 0;
        };
        if (res == 0) {
            call.reject("Unknown achievement.");
            return;
        }
        Activity activity = getActivity();
        PlayGames.getGamesSignInClient(activity).isAuthenticated()
            .addOnFailureListener(e -> call.reject("Play Games unavailable.", e))
            .addOnSuccessListener(result -> {
                if (!result.isAuthenticated()) {
                    call.reject("No Play Games profile.");
                    return;
                }
                PlayGames.getAchievementsClient(activity).unlockImmediate(activity.getString(res))
                    .addOnSuccessListener(ignored -> call.resolve())
                    .addOnFailureListener(e -> call.reject("Unable to unlock achievement.", e));
            });
    }

    @PluginMethod
    public void show(PluginCall call) {
        Activity activity = getActivity();
        PlayGames.getGamesSignInClient(activity).signIn()
            .addOnFailureListener(e -> call.reject("Sign in failed.", e))
            .addOnSuccessListener(result -> {
                if (!result.isAuthenticated()) {
                    call.reject("Sign in cancelled.");
                    return;
                }
                PlayGames.getAchievementsClient(activity).getAchievementsIntent()
                    .addOnFailureListener(e -> call.reject("Achievements unavailable.", e))
                    .addOnSuccessListener(intent -> {
                        try {
                            activity.startActivity(intent);
                            call.resolve();
                        } catch (RuntimeException e) {
                            call.reject("Achievements unavailable.", e);
                        }
                    });
            });
    }
}
