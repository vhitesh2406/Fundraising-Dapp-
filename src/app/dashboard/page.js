"use client";

import { useEffect, useState } from "react";
import Web3 from "web3";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../contractConfig";

export default function Dashboard() {
  const [web3, setWeb3] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState(null);
  const [userDonation, setUserDonation] = useState(0);
  const [target, setTarget] = useState(1); // 1 ETH target
  const [daysLeft, setDaysLeft] = useState(25);
  const [escrowAddr, setEscrowAddr] = useState(null);

  // ✅ Initialize web3 + contract + account only once
  useEffect(() => {
    if (typeof window !== "undefined" && window.ethereum) {
      const w3 = new Web3(window.ethereum);
      const c = new w3.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);
      setWeb3(w3);
      setContract(c);

      window.ethereum
        .request({ method: "eth_accounts" })
        .then((accounts) => {
          if (accounts.length) setAccount(accounts[0]);
        });
    }

    // Days left calculation and auto-update
    const updateDaysLeft = () => {
      const now = new Date();
      const endDate = new Date();
      endDate.setDate(now.getDate() + 25); // Campaign deadline: 25 days
      const diff = Math.max(
        0,
        Math.ceil((endDate - now) / (1000 * 60 * 60 * 24))
      );
      setDaysLeft(diff);
    };

    updateDaysLeft(); // initial set
    const interval = setInterval(updateDaysLeft, 1000 * 60 * 60); // update every hour

    return () => clearInterval(interval); // cleanup
  }, []); // ✅ runs once only

  // ✅ Fetch blockchain data whenever contract + account are ready
  useEffect(() => {
    if (!contract || !web3 || !account) return;

    const fetchData = async () => {
      try {
        const val = await contract.methods.donations(account).call();
        setUserDonation(Number(web3.utils.fromWei(val, "ether")));

        if (contract.methods.escrow) {
          const escrow = await contract.methods.escrow().call();
          setEscrowAddr(escrow);
        }
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };

    fetchData();
  }, [contract, web3, account]); // ✅ safe deps

  const release = async (percent) => {
    if (!window.ethereum) return alert("Install MetaMask!");
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });
    try {
      await contract.methods.releaseFunds(percent).send({ from: accounts[0] });
      alert(`Released ${percent}% of funds`);
    } catch (err) {
      console.error("Release failed:", err);
    }
  };

  const refund = async () => {
    if (!window.ethereum) return alert("Install MetaMask!");
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });
    try {
      await contract.methods.refund().send({ from: accounts[0] });
      alert("Refund claimed successfully!");
    } catch (err) {
      console.error("Refund failed:", err);
    }
  };

  const ngoSupport = async () => {
    if (!window.ethereum) return alert("Install MetaMask!");
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });
    try {
      await contract.methods.ngoSupportContribution().send({ from: accounts[0] });
      alert("20% NGO Support contribution released!");
    } catch (err) {
      console.error("NGO Support failed:", err);
    }
  };

  const progress = Math.min((userDonation / target) * 100, 100);

  const btnStyle = (from, to) => ({
    background: `linear-gradient(135deg, ${from}, ${to})`,
    border: "none",
    color: "#fff",
    padding: "12px 22px",
    margin: "5px",
    borderRadius: "12px",
    cursor: "pointer",
    fontWeight: 700,
    boxShadow: "0 6px 20px rgba(0,0,0,0.2)",
    transition: "transform 0.2s",
  });

  return (
    <div
      style={{
        padding: "40px",
        fontFamily: "Poppins, sans-serif",
        background: "linear-gradient(135deg,#ffecd2,#fcb69f)",
        minHeight: "100vh",
      }}
    >
      <h1
        style={{
          color: "#1e3a8a",
          fontSize: "36px",
          fontWeight: 800,
          textShadow: "2px 2px 8px rgba(0,0,0,0.2)",
        }}
      >
        🚀 Campaign Dashboard
      </h1>

      <div
        style={{
          marginTop: "30px",
          display: "flex",
          gap: "20px",
          flexWrap: "wrap",
        }}
      >
        <Card title="Your Contribution" value={`${userDonation.toFixed(2)} ETH`} bg="#fde68a" />
        <Card title="Target" value={`${target} ETH`} bg="#a5f3fc" />
        <Card title="Days Left" value={daysLeft} bg="#fca5a5" />
      </div>

      <div style={{ marginTop: "30px" }}>
        <div
          style={{
            fontSize: "16px",
            fontWeight: 700,
            marginBottom: "10px",
            color: "#1e3a8a",
          }}
        >
          Progress
        </div>
        <div
          style={{
            background: "#e0f2fe",
            borderRadius: "12px",
            height: "25px",
            overflow: "hidden",
            boxShadow: "inset 0 2px 6px rgba(0,0,0,0.1)",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${progress}%`,
              maxWidth: "100%",
              background: "linear-gradient(90deg,#f97316,#facc15,#4ade80)",
              transition: "width 0.5s",
            }}
          />
        </div>
        <p
          style={{
            fontWeight: 700,
            marginTop: "8px",
            color: "#1e3a8a",
          }}
        >
          {progress.toFixed(0)}% funded
        </p>
      </div>

      <div
        style={{
          marginTop: "30px",
          display: "flex",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <button
          onClick={() => release(30)}
          style={btnStyle("#f472b6", "#fbbf24")}
        >
          Release 30%
        </button>
        <button
          onClick={() => release(60)}
          style={btnStyle("#38bdf8", "#0ea5e9")}
        >
          Release 60%
        </button>
        <button
          onClick={() => release(100)}
          style={btnStyle("#34d399", "#10b981")}
        >
          Release 100%
        </button>
        <button
          onClick={ngoSupport}
          style={btnStyle("#7c3aed", "#c084fc")}
        >
          NGO Support (≥80%)
        </button>
        {progress < 30 && (
          <button
            onClick={refund}
            style={btnStyle("#f87171", "#ef4444")}
          >
            Claim Refund (optional)
          </button>
        )}
      </div>

      <div style={{ marginTop: "30px", fontSize: "16px", color: "#1e3a8a" }}>
        Escrow:{" "}
        <b>
          {escrowAddr
            ? `${escrowAddr.slice(0, 6)}...${escrowAddr.slice(-4)}`
            : "—"}
        </b>
      </div>
    </div>
  );
}

function Card({ title, value, bg }) {
  return (
    <div
      style={{
        flex: "1 1 200px",
        background: bg,
        padding: "20px",
        borderRadius: "16px",
        textAlign: "center",
        fontWeight: 700,
        boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
        color: "#1e3a8a",
        fontSize: "18px",
      }}
    >
      <div>{title}</div>
      <div style={{ fontSize: "24px", marginTop: "10px" }}>{value}</div>
    </div>
  );
}
