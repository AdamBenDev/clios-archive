import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { CliosArchive } from "../target/types/clios_archive";
import { assert } from "chai";

describe("clios_archive", () => {
  // Configura il provider (il portafoglio che paga)
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.CliosArchive as Program<CliosArchive>;

  it("Può aggiungere un fatto storico!", async () => {
    // 1. Creiamo una chiave per la nuova scheda storica (come un ID univoco)
    const schedaStorica = anchor.web3.Keypair.generate();

    // 2. Chiamiamo la funzione 'aggiungi_fatto' del nostro smart contract
    // Nota: in Rust si chiama 'aggiungi_fatto', qui diventa 'aggiungiFatto' (camelCase)
    await program.methods
      .aggiungiFatto("La Caduta del Muro", "Il 9 novembre 1989 cade il muro di Berlino.")
      .accounts({
        record: schedaStorica.publicKey,
        author: provider.wallet.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .signers([schedaStorica]) // La scheda deve firmare perché viene creata ora
      .rpc();

    // 3. Verifica: Andiamo a leggere l'account dalla blockchain
    const accountSullaChain = await program.account.historicalRecord.fetch(
      schedaStorica.publicKey
    );

    // 4. Controlliamo se i dati sono giusti
    console.log("Titolo salvato:", accountSullaChain.topic);
    console.log("Descrizione salvata:", accountSullaChain.description);
    console.log("Timestamp:", accountSullaChain.timestamp.toString());

    assert.equal(accountSullaChain.topic, "La Caduta del Muro");
    assert.equal(accountSullaChain.description, "Il 9 novembre 1989 cade il muro di Berlino.");
  });
});
