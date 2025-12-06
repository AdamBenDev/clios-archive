use anchor_lang::prelude::*;

declare_id!("Evwy3G8sVnAgfWk6JQZcaVogwTgt1oBeNQLrwr6fyEWG"); // NON TOCCARE QUESTA RIGA per ora (la sistemiamo dopo)

#[program]
pub mod clios_archive {
    use super::*;

    // FUNZIONE 1: Aggiungi un fatto storico all'archivio
    pub fn aggiungi_fatto(ctx: Context<AggiungiFatto>, topic: String, description: String) -> Result<()> {
        // Prendiamo la scheda vuota (record)
        let record = &mut ctx.accounts.record;
        // Prendiamo chi sta scrivendo (author)
        let author = &ctx.accounts.author;
        // Prendiamo l'orologio della blockchain per sapere l'ora esatta
        let clock = Clock::get()?;

        // Riempiamo la scheda
        record.author = author.key();
        record.timestamp = clock.unix_timestamp;
        record.topic = topic;
        record.description = description;

        msg!("Fatto storico archiviato: {}", record.topic);
        Ok(())
    }
}

// STRUTTURA 1: Gli attori necessari per aggiungere un fatto
#[derive(Accounts)]
pub struct AggiungiFatto<'info> {
    // 1. La nuova scheda che stiamo creando (init)
    #[account(init, payer = author, space = 8 + 32 + 8 + 50 + 200)]
    pub record: Account<'info, HistoricalRecord>,
    // 2. L'autore che paga per l'affitto dello spazio (signer)
    #[account(mut)]
    pub author: Signer<'info>,
    // 3. Il sistema operativo di Solana (necessario per creare account)
    pub system_program: Program<'info, System>,
}

// DATI: Come è fatta la "Scheda Storica" fisica
#[account]
pub struct HistoricalRecord {
    pub author: Pubkey,      // Chi l'ha scritto (32 bytes)
    pub timestamp: i64,      // Quando (8 bytes)
    pub topic: String,       // Argomento (max 50 caratteri)
    pub description: String, // Il fatto storico (max 200 caratteri)
}
