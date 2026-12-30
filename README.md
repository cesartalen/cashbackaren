# Cashbackaren

Visar cashback och poäng från Klarna, Refunder och SAS EuroBonus för butiken du besöker i Chrome.

![Cashbackaren visar erbjudanden för Amazon](docs/popup.png)

## Kom igång

Du behöver [Rust](https://rustup.rs) och Chrome.

1. Hämta erbjudandena:

   ```sh
   cargo run --release -- cashback.db extension/offers.json
   ```

2. Öppna `chrome://extensions` och slå på **Programmerarläge**.
3. Klicka på **Läs in okomprimerat tillägg** och välj mappen `extension`.

Kör kommandot i steg 1 igen när du vill uppdatera erbjudandena.

## Inställningar

Klicka på tillägget och öppna **Inställningar**:

- **1 SAS-poäng i kr**: vad en poäng är värd för dig. Då visas poäng som procent eller kronor.
- **Klarna, multiplikator**: multiplicerar Klarnas cashback.

## Bra att veta

- Tillägget läser bara den lokala filen `offers.json`. Adresserna du besöker skickas ingenstans.
- Butiker matchas på domännamn utan toppdomän, så fel butik kan visas ibland.

## Tester

```sh
cargo test
node --test extension/offers.test.mjs
```
