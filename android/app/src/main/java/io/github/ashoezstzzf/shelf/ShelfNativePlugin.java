package io.github.ashoezstzzf.shelf;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * Shelf's own native bits, so no extra plugin dependencies are needed:
 * launcher shortcuts (long-press the app icon) and saving a backup with Android's file picker.
 */
@CapacitorPlugin(name = "ShelfNative")
public class ShelfNativePlugin extends Plugin {

    static final String ACTION_SCAN = "io.github.ashoezstzzf.shelf.SCAN";
    static final String ACTION_ADD = "io.github.ashoezstzzf.shelf.ADD";

    private String launchShortcut;

    @Override
    public void load() {
        Intent intent = getActivity().getIntent();
        launchShortcut = intent == null ? null : shortcutFor(intent);
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        String action = shortcutFor(intent);
        if (action == null) return;
        JSObject event = new JSObject();
        event.put("action", action);
        notifyListeners("shortcut", event, true);
    }

    @PluginMethod
    public void consumeLaunchShortcut(PluginCall call) {
        JSObject result = new JSObject();
        result.put("action", launchShortcut == null ? JSObject.NULL : launchShortcut);
        launchShortcut = null;
        call.resolve(result);
    }

    @PluginMethod
    public void saveTextFile(PluginCall call) {
        String name = call.getString("name");
        String data = call.getString("data");
        if (name == null || data == null) {
            call.reject("name and data are required");
            return;
        }
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("application/json");
        intent.putExtra(Intent.EXTRA_TITLE, name);
        startActivityForResult(call, intent, "onSaveTextFile");
    }

    @ActivityCallback
    private void onSaveTextFile(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        Uri uri = data == null ? null : data.getData();
        JSObject out = new JSObject();
        if (result.getResultCode() != Activity.RESULT_OK || uri == null) {
            out.put("saved", false);
            call.resolve(out);
            return;
        }
        try (OutputStream stream = getContext().getContentResolver().openOutputStream(uri, "wt")) {
            if (stream == null) throw new IllegalStateException("No output stream");
            stream.write(call.getString("data", "").getBytes(StandardCharsets.UTF_8));
            out.put("saved", true);
            call.resolve(out);
        } catch (Exception e) {
            call.reject("Could not write the file", e);
        }
    }

    private static String shortcutFor(Intent intent) {
        if (ACTION_SCAN.equals(intent.getAction())) return "scan";
        if (ACTION_ADD.equals(intent.getAction())) return "add";
        return null;
    }
}
