EXTENSION_NAME=gold-silver-price-tracker@SaschaU
EXTENSION_DIR=$(HOME)/.local/share/gnome-shell/extensions/$(EXTENSION_NAME)
# Korrektur: Das Quellverzeichnis ist das aktuelle Verzeichnis (PWD)
SRC_DIR=$(PWD) 
ZIP_NAME=$(EXTENSION_NAME).zip


.PHONY: build clean install uninstall zip

install: uninstall build
	@echo "Installing extension to $(EXTENSION_DIR)..."
	mkdir -p "$(EXTENSION_DIR)"
	# Kopiere alle Inhalte des aktuellen Ordners in den Zielordner
	cp -r "$(SRC_DIR/)." "$(EXTENSION_DIR)"


uninstall:
	@echo "Uninstalling extension from $(EXTENSION_DIR)..."
	rm -rf "$(EXTENSION_DIR)"

# ----------------------------------------------------
# Build / Kompilierung
# ----------------------------------------------------
build: clean
	@echo "Compiling schemas..."
	# Nur der relative Pfad zum Schema-Ordner
	glib-compile-schemas "$(SRC_DIR/)schemas"
    # ...
    
clean:
# Der Fehlerpfad ist jetzt nur noch einmal enthalten
	rm -f "$(SRC_DIR/)schemas/gschemas.compiled" 
	@echo "Removing compiled translations (.mo)..."
	find "$(SRC_DIR/)locale" -name '*.mo' -type f -delete
    
# ----------------------------------------------------
# Zip-Archiv erstellen
# ----------------------------------------------------
zip: clean build
	@echo "Creating zip archive $(ZIP_NAME)..."
	rm -f "../$(ZIP_NAME)"
	cd $(SRC_DIR) && zip -r "../$(ZIP_NAME)" "." -x '*.git*' -x '*~'
