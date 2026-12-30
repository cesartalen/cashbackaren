use cashbackaren::store::Store;

// Användning: cashbackaren [databas] [json-fil till Chrome-tillägget]
fn main() -> anyhow::Result<()> {
    let mut args = std::env::args().skip(1);
    let path = args.next().unwrap_or_else(|| "cashback.db".into());
    let mut store = Store::open(&path)?;
    let result = cashbackaren::run(&mut store);
    // Exporteras även om en källa fallerat; dess tidigare erbjudanden finns kvar.
    if let Some(json) = args.next() {
        std::fs::write(json, store.export()?)?;
    }
    result
}
