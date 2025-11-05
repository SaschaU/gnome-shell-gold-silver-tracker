/*
 * Dies ist der "Loader" für die dynamische Entwicklung.
 * GNOME Shell lädt diese Datei.
 * Diese Datei lädt dann bei jedem "enable" die eigentliche Logik
 * aus gold.js dynamisch nach.
 */
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
// KORREKTUR 1: Importiere die Basis-Klasse 'Extension'
import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';

// KORREKTUR 2: Erbe von 'Extension'
export default class ExtensionLoader extends Extension {
    constructor(metadata) {
        // KORREKTUR 3: Rufe super(metadata) auf.
        // Das ist der wichtigste Schritt. Er erstellt 'this.getSettings()',
        // 'this.uuid', 'this.dir' usw.
        super(metadata);

        this._realExtension = null;
        // 'this.uuid' wird von super() erstellt
        this._logPrefix = `[${this.uuid}] Loader:`;
    }

    /**
     * Wird aufgerufen, wenn die Erweiterung aktiviert wird.
     * Da enable() nicht 'async' sein kann, rufen wir eine
     * asynchrone Hilfsfunktion.
     */
    enable() {
        console.log(`${this._logPrefix} Enabling...`);
        this._loadAndEnable().catch(e => {
            console.error(`${this._logPrefix} Failed to load and enable: ${e}`);
            Main.notify("Error loading Gold-Silver-Tracker", e.message);
        });
    }

    /**
     * Wird aufgerufen, wenn die Erweiterung deaktiviert wird.
     */
    disable() {
        console.log(`${this._logPrefix} Disabling...`);
        this._unload();
    }

    /**
     * Die asynchrone Lade-Logik.
     */
    async _loadAndEnable() {
        // KORREKTUR 4: 'this.dir' wird von super() erstellt
        const modulePath = `file://${this.dir.get_path()}/gold.js`;

        // 2. Der "Cache-Buster"-Trick:
        // Wir hängen einen Zeitstempel an, damit GJS die Datei
        // JEDES MAL neu von der Festplatte lädt.
        const cacheBustedPath = `${modulePath}?v=${Date.now()}`;

        console.log(`${this._logPrefix} Importing from: ${cacheBustedPath}`);

        let GoldModule;
        try {
            // 3. Dynamischer Import
            GoldModule = await import(cacheBustedPath);
        } catch (e) {
            console.error(`${this._logPrefix} Error importing module: ${e}`);
            Main.notify("Syntax Error in gold.js", `${e}`);
            return; // Stoppen, wenn die gold.js einen Fehler hat
        }

        // 4. Prüfen, ob der Import erfolgreich war
        if (!GoldModule || !GoldModule.default) {
            console.error(`${this._logPrefix} Module imported, but 'default' export is missing!`);
            return;
        }

        // 5. Alte Instanz entladen, falls vorhanden
        if (this._realExtension) {
            this._unload();
        }

        // 6. Neue Instanz der echten Extension erstellen und aktivieren
        console.log(`${this._logPrefix} Module loaded. Instantiating and enabling real extension...`);
        // KORREKTUR 5: Wir übergeben 'this' (die Loader-Instanz,
        // die jetzt eine 'Extension' IST) an die gold.js-Klasse.
        this._realExtension = new GoldModule.default(this);
        this._realExtension.enable();
    }

    /**
     * Eine saubere Methode zum Entladen der echten Erweiterung.
     */
    _unload() {
        if (this._realExtension) {
            console.log(`${this._logPrefix} Unloading real extension.`);
            try {
                this._realExtension.disable();
            } catch (e) {
                console.error(`${this._logPrefix} Error during disable: ${e}`);
            }
            this._realExtension = null;
        } else {
            console.log(`${this._logPrefix} No real extension instance to unload.`);
        }
    }
}