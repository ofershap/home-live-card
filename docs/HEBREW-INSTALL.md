# Hebrew / RTL installation and rollback

The bundle provides the existing card type `custom:home-live-card` and its editor. **Do not load an upstream copy and this copy as separate dashboard resources at the same time.** They register the same custom elements, and Home Assistant may load dashboard resources globally. If the household already uses the upstream card, test this build on a separate Home Assistant instance first or agree on a controlled switch and rollback with the administrator.

1. Use an authorized Home Assistant administrator session and an approved method to write to `/config/www/`. A host/SSH account is not required if the owner already has a supported way to install dashboard resources and place the file. Do not expose a new port or reset an account to install this card.
2. Copy the reviewed `dist/home-live-card.js` as `/config/www/home-live-card-he.js`. Leave the upstream file untouched. Use a separate test dashboard. In storage mode, add its resource URL `/local/home-live-card-he.js?v=he1` as **JavaScript Module** under the dashboard resources settings; in YAML mode, use your existing `lovelace.resources` setup. If another resource already serves this card type, do not add the second resource until Step 1's conflict is resolved.
3. Start with the example below, which uses only an illustrated room and no devices. Enable only safe, approved entities after the card renders. `load_font: false` avoids the optional Google font; omit the Liquid palette or set `background_image: none` if you do not want the optional remote wallpaper.

```yaml
type: custom:home-live-card
language: he
load_font: false
rooms:
  - id: living
    name: סלון
    type: living
    image: false
    devices: []
```

4. Reload and open the test dashboard both as a Hebrew-profile user (`language: auto`) and as an English-profile user. Check the editor and a phone before using it as a main dashboard. Technical entity IDs stay as configured.
5. To roll back, remove the test card and resource, restore the original resource URL if one was replaced, and reload the dashboard. Keep the old JS file and dashboard config unchanged until the verification is complete.

Home Assistant reference: [Custom cards and JavaScript module resources](https://developers.home-assistant.io/docs/frontend/custom-ui/custom-card/).
