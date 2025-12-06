"use client";
import { useState, useEffect } from "react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Program, AnchorProvider, web3, Idl } from "@coral-xyz/anchor";
import { PublicKey } from "@solana/web3.js";
import idl from "./idl.json";

const PROGRAM_ID = new PublicKey("Evwy3G8sVnAgfWk6JQZcaVogwTgt1oBeNQLrwr6fyEWG");

export default function Home() {
  const { connection } = useConnection();
  const wallet = useWallet();

  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("");
  const [fattiStorici, setFattiStorici] = useState<any[]>([]);

  // FUNZIONE 1: Carica i dati dalla Blockchain
  const caricaStoria = async () => {
    if (!wallet.publicKey) return;
    try {
      // @ts-ignore
      const provider = new AnchorProvider(connection, wallet, {});
      const program = new Program(idl as Idl, provider);
      
      // Chiediamo TUTTI gli account "historicalRecord" esistenti
      const accounts = await program.account.historicalRecord.all();
      
      // Li ordiniamo dal più recente al più vecchio
      const ordinati = accounts.sort((a, b) => 
        b.account.timestamp - a.account.timestamp
      );
      
      setFattiStorici(ordinati);
    } catch (e) {
      console.error("Errore caricamento:", e);
    }
  };

  // Carica la storia appena connetti il wallet
  useEffect(() => {
    caricaStoria();
  }, [wallet.publicKey]);

  // FUNZIONE 2: Scrive sulla Blockchain
  const pubblicaFatto = async () => {
    if (!wallet.publicKey) {
      setStatus("❌ Connetti prima il wallet!");
      return;
    }
    setStatus("⏳ Invio in corso...");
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
      
      // Ricarica la lista per vedere subito il nuovo fatto
      await caricaStoria();

    } catch (error) {
      console.error(error);
      setStatus("❌ Errore.");
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center p-24 bg-slate-900 text-white">
      <div className="absolute top-4 right-4">
        <WalletMultiButton style={{ backgroundColor: '#512da8' }} />
      </div>

      <h1 className="text-4xl font-bold mb-4">🏛️ Clio's Archive</h1>
      <p className="text-xl mb-8 text-gray-300">La storia immutabile.</p>

      {/* MODULO */}
      <div className="bg-slate-800 p-8 rounded-xl border border-slate-700 w-full max-w-md mb-12">
        <input 
          type="text"
          placeholder="Titolo Evento"
          className="w-full p-3 mb-4 rounded bg-slate-900 border border-slate-600 outline-none"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
        <textarea 
          placeholder="Descrizione..."
          className="w-full p-3 mb-4 rounded bg-slate-900 border border-slate-600 outline-none h-24"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button 
          onClick={pubblicaFatto}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded"
        >
          Pubblica
        </button>
        {status && <p className="mt-4 text-center text-yellow-400 font-bold">{status}</p>}
      </div>

      {/* LISTA FATTI STORICI */}
      <div className="w-full max-w-2xl">
        <h2 className="text-2xl font-bold mb-6 border-b border-gray-700 pb-2">📜 Archivio ({fattiStorici.length})</h2>
        
        {fattiStorici.length === 0 ? (
            <p className="text-gray-500 text-center">L'archivio è ancora vuoto...</p>
        ) : (
            fattiStorici.map((item, index) => (
            <div key={index} className="bg-slate-800 p-6 rounded-lg mb-4 border border-slate-700 hover:border-purple-500 transition-colors">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-purple-300">{item.account.topic}</h3>
                    <span className="text-xs text-gray-500">
                        {new Date(item.account.timestamp * 1000).toLocaleDateString()}
                    </span>
                </div>
                <p className="text-gray-300">{item.account.description}</p>
                <p className="text-xs text-gray-600 mt-4 font-mono truncate">ID: {item.publicKey.toString()}</p>
            </div>
            ))
        )}
      </div>
    </main>
  );
}
