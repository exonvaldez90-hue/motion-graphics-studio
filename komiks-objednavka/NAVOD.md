# Spuštění objednávkového formuláře (zdarma, cca 5 minut)

1. Otevři https://script.google.com a klikni **Nový projekt**. Pojmenuj ho „KOMIKS objednávky“.
2. Do souboru `Code.gs` vlož celý obsah souboru **Code.gs** (původní text smaž).
3. Vlevo **+ → HTML**, název `Index` (bez .html). Vlož celý obsah souboru **Index.html**.
4. Nahoře vyber funkci **setup** a klikni **Spustit**. Google se zeptá na oprávnění (Gmail, Disk, Tabulky) → Povolit.
   (Hláška „Google tuto aplikaci neověřil“ → Rozšířené → Přejít na KOMIKS objednávky. Je to tvůj vlastní skript.)
5. **Nasadit → Nové nasazení → typ Webová aplikace**:
   - Spustit jako: **Já**
   - Kdo má přístup: **Kdokoli**
   → Nasadit. Zkopíruj URL končící `/exec` – to je odkaz do bia.
6. Udělej si zkušební objednávku. Musí ti přijít e-mail s fotkami a v Disku vznikne složka „KOMIKS objednávky“ + tabulka.

## Jak to funguje
- Zákazník vybere balíček, přiloží fotky, napíše námět/poznámku a kontakt → zobrazí se QR platba (ČSOB 276585580/0300, VS 260001, 260002, …).
- Tobě hned přijde e-mail s objednávkou a fotkami; odpovědí na něj píšeš přímo zákazníkovi.
- Platbu spáruješ podle VS ve výpisu ČSOB a v tabulce přepíšeš stav na „zaplaceno“.
- Volitelně: v Code.gs `SEND_CUSTOMER_EMAIL: true` → zákazník dostane potvrzení s platebními údaji z tvého Gmailu.
- Po změně kódu: Nasadit → Spravovat nasazení → upravit → Verze: Nová (URL zůstane stejná).
