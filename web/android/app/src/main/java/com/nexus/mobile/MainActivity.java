package com.nexus.mobile;

import android.Manifest;
import android.content.Context;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private PowerManager.WakeLock cpuWakeLock;
    private final ActivityResultLauncher<String> localNetworkPermissionLauncher =
        registerForActivityResult(new ActivityResultContracts.RequestPermission(), granted -> {
            if (Boolean.TRUE.equals(granted)) {
                NexusBackgroundService.startOrUpdate(this);
            }
        });

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(NexusNativeAlertPlugin.class);
        super.onCreate(savedInstanceState);
        NexusNativeAlertPlugin.ensureUrgentChannel(this);
        acquireCpuWakeLock();
        ensureLocalNetworkPermission();
        NexusBackgroundService.startOrUpdate(this);
    }

    private void ensureLocalNetworkPermission() {
        if (Build.VERSION.SDK_INT >= 37) {
            if (
                ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_LOCAL_NETWORK) !=
                PackageManager.PERMISSION_GRANTED
            ) {
                localNetworkPermissionLauncher.launch(Manifest.permission.ACCESS_LOCAL_NETWORK);
            }
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        NexusNativeAlertPlugin.setAppInForeground(true);
    }

    @Override
    public void onPause() {
        NexusNativeAlertPlugin.setAppInForeground(false);
        super.onPause();
    }

    @Override
    public void onStop() {
        NexusNativeAlertPlugin.setAppInForeground(false);
        super.onStop();
    }

    @Override
    public void onDestroy() {
        NexusNativeAlertPlugin.setAppInForeground(false);
        super.onDestroy();
        if (cpuWakeLock != null && cpuWakeLock.isHeld()) {
            try {
                cpuWakeLock.release();
            } catch (Exception ignored) {
            }
        }
    }

    private void acquireCpuWakeLock() {
        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (pm != null) {
                cpuWakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "nexus:daemon_keepalive");
                cpuWakeLock.acquire();
            }
        } catch (Exception ignored) {
        }
    }
}
