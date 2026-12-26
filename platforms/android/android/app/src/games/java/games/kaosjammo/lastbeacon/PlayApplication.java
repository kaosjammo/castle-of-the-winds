package games.kaosjammo.lastbeacon;

import android.app.Application;
import com.google.android.gms.games.PlayGamesSdk;

public class PlayApplication extends Application implements MainActivity.Games {
    @Override public void onCreate() {
        super.onCreate();
        PlayGamesSdk.initialize(this);
    }

    @Override public void register(MainActivity activity) {
        activity.registerPlugin(BeaconGames.class);
    }
}
