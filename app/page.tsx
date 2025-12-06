"use client";
import { useState } from "react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Program, AnchorProvider, web3, Idl } from "@coral-xyz/anchor";
import { PublicKey } from "@solana/web3.js";
import idl from "./idl.json";

// Il tuo Program ID ufficiale
const PROGRAM_ID = new PublicKey("Evwy3G8sVnAgfWk6JQZcaVogwTgt1oBeNQLrwr6fyEWG");

export default function Home() {
  const { connection } = useConnection();
  const wallet = useWallet();

  // Variabili per salvare quello che scrivi
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("");

  const pubblicaFatto = async () => {
    if (!wallet.publicKey) {
      setStatus("❌ Connetti prima il wallet!");
      return;
    }

    setStatus("⏳ Invio in corso... approva nel wallet.");

    try {
      // @ts-ignore
      const provider = new AnchorProvider(connection, wallet, {});
      const program = new Program(idl as Idl, provider);

      const nuovaScheda = web3.Keypair.generate();

      await program.methods
        .aggiungiFatto(topic, description)
        .accounts({
          record: nuovaScheda.publicKey,
          author: wallet.publicKey,
        })
        .signers([nuovaScheda])
        .rpc();

      setStatus("✅ Fatto storico archiviato!");
      setTopic("");
      setDescription("");
      console.log("Indirizzo scheda:", nuovaScheda.publicKey.toString());

    } catch (error) {
      console.error(error);
      setStatus("❌ Errore: vedi console.");
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center p-24 bg-slate-900 text-white">
      <div className="absolute top-4 right-4">
        <WalletMultiButton style={{ backgroundColor: '#512da8' }} />
      </div>

      <h1 className="text-4xl font-bold mb-4">🏛️ Clio's Archive</h1>
      <p className="text-xl mb-12 text-gray-300">Scrivi la storia sulla blockchain.</p>

      <div className="bg-slate-800 p-8 rounded-xl border border-slate-700 w-full max-w-md">
        <div className="mb-4">
          <label className="block text-sm font-bold mb-2">Titolo</label>
          <input 
            type="text"
            className="w-full p-3 rounded bg-slate-900 border border-slate-600 outline-none"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-bold mb-2">Descrizione</label>
          <textarea 
            className="w-full p-3 rounded bg-slate-900 border border-slate-600 outline-none h-32"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <button 
          onClick={pubblicaFatto}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded"
        >
          Pubblica
        </button>

        {status && <p className="mt-4 text-center text-yellow-400">{status}</p>}
      </div>
    </main>
  );
}
