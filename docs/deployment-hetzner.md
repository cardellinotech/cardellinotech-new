# cardellino.tech auf dem bestehenden DKF-VPS

Stand: 7. Dezember 2026. **Vorbereitet, noch nicht installiert oder veröffentlicht.**
Dieser PR ergänzt die Website aus PR #6; solange #6 offen ist, hat dieser PR dessen Branch als Basis. Nach dessen Merge auf `main` umstellen. Nicht den Hosting-Branch in den Website-Branch mergen, um die Änderungen getrennt zu halten.

## Architektur und Grenzen

`cardellino.tech` und `www.cardellino.tech` → vorhandener Host-Nginx mit Let's Encrypt → **127.0.0.1:3001** → eigener Compose-Stack `cardellinotech` in **/opt/cardellinotech**. `www` leitet auf die Hauptdomain um. DKF behält seinen Stack, Port 3000, seine Datenbank und Konfiguration. Kein neuer Server, keine Datenbank, kein SMTP-Versand: Kontakt bleibt ein E-Mail-Link zu united-domains.

Das Image enthält den Next.js-Standalone-Build, läuft als UID 1000 mit schreibgeschütztem Dateisystem und begrenzten CPU-/RAM-/Prozessressourcen. Native Builds für AMD64 und ARM64 testen auch die Bildoptimierung mit sharp. Images haben vollständige Commit-SHAs als Tags; kein produktives `latest`. Der Rollout ersetzt einen einzelnen Container; eine kurze Unterbrechung ist möglich. Es gibt keine Zero-Downtime-Zusage.

## 1. Vor dem ersten öffentlichen Betrieb prüfen

Diese Schritte werden erst nach Freigabe auf dem VPS ausgeführt. Vorhandene DKF-Server-Setup-Skripte **nicht erneut ausführen**: dieses Projekt braucht weder ein Betriebssystem-Upgrade noch Änderungen an SSH, Firewall, Docker-Daemon oder DKF.

- Bestehenden Hetzner-VPS und Standort Nürnberg im Konto bestätigen; AVV selbst abschließen/prüfen. `lib/business.mjs: hostingPrivacyReviewed` bleibt bis zur tatsächlichen Prüfung `false`.
- Ubuntu mit systemd, Docker Engine + Compose **≥ 2.24.4**, Nginx, certbot mit nginx-Plugin und logrotate voraussetzen. Fehlende Pakete gezielt installieren, keine pauschalen Updates im Installationsskript.
- Freien Port 3001, Ressourcen und bestehende Domains erfassen: `sudo ss -ltnp`, `free -h`, `df -h`, `docker compose ls`, `sudo nginx -T`. Ausgabe kann private Konfiguration enthalten: nicht ins Repository oder Chat kopieren. DKF und ggf. WordPress vor und nach Einrichtung per HTTPS prüfen.
- Bestehende Backup-/Snapshot- und Log-Export-Regeln prüfen. Für CardellinoTech gelten höchstens 30 Tage für rollierende technische Sicherungen; diese Website hat keine persistente Datenbank. Quellcode, Build und Konfiguration sind reproduzierbar. Keine neuen personenbezogenen App-Backups nötig.
- `/run` muss tmpfs sein und Swap deaktiviert sein: `findmnt /run`, `swapon --show`. Bei vorhandenem Swap **nicht automatisch abschalten**; zuerst Kapazität und Folgen für DKF klären. Der Installer stoppt in diesem Fall. RAM-Logs dürfen auch nicht durch RAM-Snapshots, Crash-Dumps, Log-Exporter oder längere Sicherungen kopiert werden.
- Vercel-Integration prüfen: ein Merge nach `main` könnte dort weiterhin eine Veröffentlichung auslösen. Eine bestehende Produktivverbindung gezielt im Konto umstellen, bevor die Domain umzieht; Vorschauen dürfen bleiben.

## 2. Verzeichnisse und Log-Regeln einrichten

Deploymentdateien des geprüften Hosting-Commits auf den Server kopieren. Anschließend auf dem Server (hier vorhandener Deploy-Benutzer `deploy`; vorher bestätigen):

```sh
sudo install -d -m 0750 -o deploy -g deploy /opt/cardellinotech
# compose.yaml, rollout.sh und remote-deploy.sh in dieses Verzeichnis kopieren.
# Die übrigen deploy/-Dateien für die einmalige Einrichtung zusammen bereithalten.
sudo bash deploy/install-host-config.sh
systemctl status run-cardellinotech.mount cardellinotech-logrotate.timer
systemctl list-timers cardellinotech-logrotate.timer
sudo logrotate --debug /etc/cardellinotech-logrotate.conf
```

Der Installer richtet nur einen eigenen, auf **64 MiB begrenzten tmpfs-Mount**, tmpfiles-Verzeichnisse sowie eine eigene Logrotate-Unit und einen täglichen Timer ein. Er aktiviert weder den Nginx-VHost noch einen Container. Die Mount-/tmpfiles-Reihenfolge stellt die Verzeichnisse nach Neustarts wieder her. Nach Einrichtung zusätzlich einen kontrollierten Neustart mit DKF abstimmen und die Reihenfolge auf dem tatsächlichen VPS prüfen.

**Löschung:** Nginx-Access-/Error-Logs und Next.js-Ausgabe liegen ausschließlich unter `/run/cardellinotech/`. Docker hat für diesen Container `logging: none`; `docker logs` bleibt daher leer. Next.js schreibt in `app/runtime.log`. Tägliche Rotation mit fünf Archiven, `maxage 5` und Rotation auch leerer Dateien hält Einträge bei funktionierendem Timer normalerweise unter sechs Tagen und damit unter der freigegebenen Sieben-Tage-Grenze. Neustarts löschen RAM-Logs früher. `copytruncate` vermeidet Eingriffe in die gemeinsame Nginx-Instanz; dabei können einzelne Diagnoselogzeilen verloren gehen.

Timer und Servicefehler überwachen: `systemctl --failed`, `systemctl status cardellinotech-logrotate.service`, `journalctl -u cardellinotech-logrotate.service`. Ein ausgefallener Timer ist ein Betriebsfehler und muss innerhalb des verbleibenden Puffers behoben werden. Die Altersgrenze ist keine Eigenschaft von Docker-Größenlimits. Kein externer Log-Export ist eingerichtet. Im Access-Log stehen IP, Zeitpunkt, Methode, Pfad, Status und Größe, aber keine Query-Parameter, Referer oder User-Agents. Fehlerlogs können technische Anfragedetails enthalten; keine Kontaktinhalte oder Zugangsdaten aktiv protokollieren.

E-Mail-Löschung passiert **im united-domains-Postfach und ggf. im Geschäftsarchiv**, nicht auf dem Webserver. Abgeschlossene unverbindliche Anfragen nach sechs Monaten löschen, gesetzlich aufbewahrungspflichtige Korrespondenz/Buchungsbelege getrennt nach sechs/acht Jahren behandeln. Provider-Backups und Wiederherstellungen mit prüfen. Dieser PR erhält keinen Postfachzugriff und richtet keine pauschale Löschung sämtlicher Geschäftsmails ein. Die 30-Tage-Grenze technischer Sicherungen ersetzt kein gesetzliches Archiv.

## 3. GitHub und Registry vorbereiten

Im Repository ein geschütztes Environment **production** anlegen. Soweit im GitHub-Tarif verfügbar, Reviewer und ausschließlich `main` als erlaubten Deployment-Branch setzen. Zugangsdaten dort als **Secrets** hinterlegen:

| Secret | Inhalt |
| --- | --- |
| `VPS_HOST` | Hostname oder IP des bestehenden DKF-VPS, SSH-Port 22 |
| `VPS_USER` | Bestätigter Deploy-Benutzer |
| `VPS_SSH_KEY` | Eigener SSH-Deploy-Schlüssel für dieses Repository |
| `VPS_KNOWN_HOSTS` | Vorab unabhängig geprüfter Host-Key-Eintrag, passend zu VPS_HOST |

Host-Fingerprint über bereits vertrauenswürdigen Zugang/Hetzner-Konsole vergleichen, nicht ungeprüft `ssh-keyscan` übernehmen. Keine Schlüssel in Chat, Git, Compose oder `.env`. Docker-Gruppenzugriff ist praktisch Root-Zugriff: nur dem nötigen Benutzer erlauben. Keine neue globale SSH-/sudo-Regel wird hier angelegt.

GitHub-**Variable** `DEPLOY_ENABLED` zunächst weglassen oder `false` lassen. Pull Requests führen Prüfungen, beide Architektur-Builds, Container-Smoke-Tests und Trivy-Scans aus; sie veröffentlichen keine Images und führen kein SSH aus. Auf `main` werden erst erfolgreich geprüfte/gescannte Architektur-Images und dann deren gemeinsames GHCR-Manifest veröffentlicht. HIGH/CRITICAL-Befunde sperren die Veröffentlichung. Dependabot prüft Dockerbasis und Actions wöchentlich; externe Actions sind auf Commit-SHAs fixiert.

Für ein privates GHCR-Paket dem Repository Zugriff auf das Paket `ghcr.io/cardellinotech/cardellinotech-new` gewähren (Manage Actions access). Zum Pull wird nur der kurzlebige `GITHUB_TOKEN` per SSH-stdin verwendet. Eigene temporäre Docker-Anmeldung vermeidet Veränderungen an DKFs Registry-Zugang und wird nach dem Rollout entfernt. Keine dauerhafte Registry-Anmeldung auf dem Host nötig.

## 4. Vorschau, DNS und HTTPS

Zuerst das geprüfte Image auf einem lokalen/isolierten Testsystem mit `bash tests/hosting-smoke.sh` prüfen. Für die spätere Prüfung auf dem echten VPS kann der Container nach expliziter Freigabe auch vor der öffentlichen VHost-Aktivierung nur über localhost gestartet werden; mit SSH-Port-Forwarding beide Sprachseiten und Rechtstexte ansehen. Dafür ggf. kurzzeitig interaktiv an GHCR anmelden und danach wieder abmelden. Andere Anwendungen währenddessen prüfen.

Den eigenen HTTP-VHost zuerst nach der untenstehenden Anleitung aktivieren, damit Anfragen beim DNS-Wechsel nicht beim Default-VHost und dessen Log-Regeln landen. Danach beim DNS-Anbieter A für **cardellino.tech** und **www.cardellino.tech** auf die VPS-IPv4 setzen; AAAA nur mit funktionierender VPS-IPv6 setzen bzw. alte falsche Einträge entfernen. Bestehende MX-, SPF-, DKIM-, DMARC- und Mail-Verifikationseinträge erhalten. Alte Einträge/TTL für Rückweg sichern. Nichts davon wird durch den CI-Workflow geändert.

Nach Datenschutzprüfung und Veröffentlichungsfreigabe den HTTP-Bootstrap-VHost installieren:

```sh
sudo install -m 0644 deploy/nginx/cardellinotech.conf /etc/nginx/sites-available/cardellinotech.conf
sudo ln -s /etc/nginx/sites-available/cardellinotech.conf /etc/nginx/sites-enabled/cardellinotech.conf
sudo nginx -t
sudo systemctl reload nginx
# Jetzt DNS wie oben beschrieben umstellen und Auflösung für beide Hosts prüfen.
sudo certbot --nginx -d cardellino.tech -d www.cardellino.tech --redirect
sudo nginx -t
sudo certbot renew --dry-run
```

Vor `ln -s` sicherstellen, dass kein gleichnamiger VHost existiert. Kein bestehender Default-/DKF-VHost wird entfernt. Certbot ergänzt HTTPS und HTTP→HTTPS; `www` bleibt auf die feste Hauptdomain gerichtet. Zertifikats-Erneuerungstimer prüfen. Der Workflow überschreibt den von Certbot ergänzten VHost später **nicht**. TLS-Änderungen kontrolliert in die Betriebsdokumentation übernehmen. HSTS erst nach funktionierendem HTTPS bewerten.

Nun Freigabe der Rechtstexte und tatsächlichen Löschung dokumentieren, `hostingPrivacyReviewed` nach bestätigtem AVV/Prüfung separat setzen. Ein vorbereiteter Installer allein belegt keine wirksame Löschung im Produktionsbetrieb. Vorher kein öffentlicher Launch. Die Sprachseiten erhalten die feste Produktionsdomain als metadataBase, selbstreferenzierende Canonicals und Sprachalternativen. Sitemap, robots.txt und finales Vorschaubild bleiben Punkte der Launch-Checkliste.

## 5. Manuell veröffentlichen und prüfen

Nach Merge beider PRs, abgeschlossener Einrichtung und Freigabe `DEPLOY_ENABLED=true` setzen. Unter **Actions → Hosting CI / Publish / Deploy → Run workflow → main → deploy=true** starten. Pushes allein lösen **keinen** Server-Rollout aus. Auch ein Workflow-Start auf einem anderen Branch darf nicht deployen.

Der Rollout validiert die volle Commit-SHA, sperrt parallele Aufrufe, zieht das Image vor dem Neustart und wartet auf Container-Healthcheck plus localhost-HTTP. `current-sha` wird erst nach Erfolg gespeichert; bei Fehler geht er auf das vorherige lokale Image zurück. Beim ersten fehlerhaften Rollout ohne Vorgänger wird die neue App gestoppt. Compose-Konfiguration wird dabei nicht auf eine frühere Version zurückgesetzt: größere Infrastrukturänderungen benötigen eine eigene Rückwegplanung.

```sh
curl -fsS https://cardellino.tech/api/health
curl -I https://cardellino.tech/de
curl -I https://cardellino.tech/en
curl -I https://www.cardellino.tech/de
curl -I http://cardellino.tech/de
```

Anschließend `/de`, `/en`, Impressum, Datenschutz, Bildoptimierung und E-Mail-Entwürfe auf Desktop und Smartphone prüfen; Testmail selbst senden und Empfang bestätigen. DKF/weitere VPS-Domains erneut prüfen. HTTPS-Fehler, falsches DNS und Zertifikate können trotz gesundem Container auftreten: der Workflow meldet dann einen Fehler, die neue App bleibt zunächst aktiv. In diesem Fall nach Diagnose manuell zurückrollen.

## Rückweg

Auf dem VPS als Deploy-Benutzer (vorherigen Stand nicht per Image-Prune entfernen):

```sh
cd /opt/cardellinotech
export APP_TAG=$(cat previous-sha)
docker compose up -d --no-deps --pull never app
curl -fsS http://127.0.0.1:3001/api/health
curl -fsS https://cardellino.tech/de >/dev/null
printf '%s\n' "$APP_TAG" > current-sha
```

Kein `docker compose down` für DKF, kein globales `docker system prune`, kein Zurücksetzen der gemeinsamen Nginx-Konfiguration. Falls die neue VHost-Konfiguration selbst fehlerhaft ist, nur deren Symlink entfernen, `nginx -t` ausführen und Nginx reloaden. Beim ersten Launch gibt es noch keinen Vorgänger: neuen VHost deaktivieren, neuen Stack stoppen und erforderlichenfalls ausschließlich die gesicherten DNS-Einträge zurückstellen. Log-Mount/Timer erst entfernen, nachdem diese App und ihr VHost gestoppt sind.

## Lokale Prüfungen

```sh
npm run lint && npm test && npm run build && npm run typecheck
bash tests/hosting-config.sh
docker build -t cardellinotech-hosting:test .
bash tests/hosting-smoke.sh
```

Config-Test: wegwerfbares Ubuntu, Shellcheck, Nginx-Syntax/www-Redirect und neun simulierte Tagesrotationen plus sechs Leertage. Smoke-Test: eigener Compose-Projektname/Port 3011, Healthcheck, DE/EN/Rechtstexte, Root-Redirect, 404, Bildoptimierung, UID, RAM-Logs und schreibgeschütztes Root-Dateisystem. Test-Container/Netze werden wieder entfernt. Sie ersetzen nicht den noch ausstehenden Test auf dem geteilten Produktions-VPS.

Technische Referenzen: [Next.js Docker-Beispiel](https://github.com/vercel/next.js/tree/canary/examples/with-docker), [Docker-Logging](https://docs.docker.com/engine/logging/configure/), [Nginx-Log-Konfiguration](https://nginx.org/en/docs/http/ngx_http_log_module.html).

Prüfergebnis dieses PRs: lokaler ARM64-Build mit Node 24.23.0, Trivy 0.77.0 ohne HIGH/CRITICAL-Befunde im finalen Laufzeitimage. Das zuvor geprüfte ältere Basisimage hatte OS- und mitgelieferte Paketmanager-Befunde; das finale Image nutzt die aktuelle Basis und enthält keine npm-/Yarn-Laufzeitwerkzeuge. Vollständiger npm-Audit: 0 bekannte Schwachstellen. AMD64 wird zusätzlich im GitHub-Workflow geprüft. Prüfungen sind Momentaufnahmen, keine Zusage zukünftiger Schwachstellenfreiheit.
