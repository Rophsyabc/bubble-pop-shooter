    const { AdMob } = Capacitor.Plugins;
    // ... inside init()
    if (AdMob) {
        await AdMob.initialize();
    }
    