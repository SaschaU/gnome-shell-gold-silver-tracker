import Adw from 'gi://Adw';
import Gtk from 'gi://Gtk';
import GObject from 'gi://GObject';
import Gio from 'gi://Gio';
// KORREKTUR: Dies ist der neue Pfad für GNOME 45+
import { ExtensionPreferences, gettext as _ } from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';


const SCHEMA_ID = 'org.gnome.shell.extensions.gold-silver-price-tracker';
const UUID = 'gold-silver-price-tracker@SaschaU';

export default class PriceTrackerPreferences extends ExtensionPreferences {

constructor(extension) {
        super(extension);
    }

    fillPreferencesWindow(window) {
        // KORREKTUR: Die geerbte Methode getSettings() benötigt die Schema-ID,
        // um zu wissen, welche Einstellungen geladen werden sollen.
        const settings = this.getSettings(SCHEMA_ID); // WAR: this.getSettings()

        // 1. Hauptseite
        const page = new Adw.PreferencesPage({
            title: _('Einstellungen'),
            icon_name: 'dialog-information-symbolic',
        });
        window.add(page);

        // 2. KORREKTUR: Gruppe für Update-Intervall (ersetzt Position)
        const intervalGroup = new Adw.PreferencesGroup({
            title: _('Update-Intervall'),
            description: _('Legt fest, wie oft (in Minuten) die Preise aktualisiert werden.'),
        });
        page.add(intervalGroup);

        // --- Intervall-Einstellung (Minuten) ---
        const intervalRow = new Adw.ActionRow({
            title: _('Intervall (in Minuten)'),
            subtitle: _('Setzt das Abrufintervall (Standard: 5 Minuten).'),
        });
        
        const intervalScale = new Gtk.SpinButton({
            adjustment: new Gtk.Adjustment({
                lower: 1,       // Mindestens 1 Minute
                upper: 60,      // Höchstens 60 Minuten
                step_increment: 1,
                page_increment: 5,
            }),
            climb_rate: 1,
            digits: 0,
            width_request: 100,
        });

        // Binding an das NEUE Schema-Feld 'update-interval'
        settings.bind('update-interval', intervalScale, 'value', Gio.SettingsBindFlags.DEFAULT);
        
        intervalRow.add_suffix(intervalScale);
        intervalGroup.add(intervalRow);


        // 3. Gruppe für Währung (bleibt unverändert)
        const currencyGroup = new Adw.PreferencesGroup({
            title: _('Währung'),
            description: _('Wählt die Währung für die Edelmetallpreise.'),
        });
        page.add(currencyGroup);

        // --- Währungsauswahl ---
        const currencyModel = new Gtk.ListStore();
        currencyModel.set_column_types([GObject.TYPE_STRING, GObject.TYPE_STRING]);
        
        const currencies = [
            ['EUR', 'Euro (€)'],
            ['USD', 'US Dollar ($)'],
            ['GBP', 'Brit. Pfund (£)']
        ];
        
        currencies.forEach(([code, name]) => {
            const iter = currencyModel.append();
            currencyModel.set(iter, [0, 1], [code, name]);
        });
        
        const currencyComboBox = new Gtk.ComboBox({ model: currencyModel });
        const renderer = new Gtk.CellRendererText();
        currencyComboBox.pack_start(renderer, true);
        currencyComboBox.add_attribute(renderer, 'text', 1);
        
        // Initialwert setzen und Binden
        const initialCurrency = settings.get_string('currency');
        for (let i = 0; i < currencies.length; i++) {
            if (currencies[i][0] === initialCurrency) {
                currencyComboBox.set_active(i);
                break;
            }
        }

        currencyComboBox.connect('changed', () => {
            const [success, iter] = currencyComboBox.get_active_iter();
            if (success) {
                const value = currencyModel.get_value(iter, 0);
                settings.set_string('currency', value);
            }
        });
        
        const currencyRow = new Adw.ActionRow({
            title: _('Wähle die Währung'),
        });

        currencyRow.add_suffix(currencyComboBox);
        currencyGroup.add(currencyRow);
    }
}