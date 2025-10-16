"use client";
import { useEffect, useState } from "react";
import Web3 from "web3";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../contractConfig";

export default function Donors() {
  const [web3, setWeb3] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState(null);
  const [userDonation, setUserDonation] = useState(0);
  const [donors, setDonors] = useState([]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.ethereum) {
      const w3 = new Web3(window.ethereum);
      setWeb3(w3);
      const c = new w3.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);
      setContract(c);

      window.ethereum.request({ method: "eth_accounts" }).then((accounts) => {
        if (accounts.length) setAccount(accounts[0]);
      });
    }
  }, []);

  useEffect(() => {
    if (!contract || !web3 || !account) return;

    const fetchData = async () => {
      try {
        // Fetch your donation
        const val = await contract.methods.donations(account).call();
        if (val > 0) {
          setUserDonation(web3.utils.fromWei(val, "ether"));
        }

        // Track donors (just showing contributors that donated)
        const pastEvents = await contract.getPastEvents("Donated", {
          fromBlock: 0,
          toBlock: "latest",
        });

        const donorList = pastEvents.map(e => ({
          address: e.returnValues.donor,
          amount: web3.utils.fromWei(e.returnValues.amount, "ether"),
        }));

        setDonors(donorList);
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, [contract, web3, account]);

  return (
    <div style={{ padding: "30px", fontFamily: "Poppins, sans-serif", background: "linear-gradient(135deg,#fef9c3,#fbcfe8)", minHeight: "100vh" }}>
      <h1 style={{ fontSize: "32px", fontWeight: 800, color: "#9333ea" }}>🌟 Contributors</h1>

      {donors.length === 0 ? (
        <p>No contributions yet</p>
      ) : (
        <div style={{ marginTop: "20px", display: "grid", gap: "12px" }}>
          {donors.map((d, i) => (
            <div key={i} style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "12px 18px",
              borderRadius: "12px",
              background: "linear-gradient(135deg,#fef08a,#fb7185)",
              color: "#1e3a8a",
              fontWeight: 700,
              boxShadow: "0 4px 10px rgba(0,0,0,0.15)"
            }}>
              <span>{d.address.slice(0,6)}...{d.address.slice(-4)}</span>
              <span>{Number(d.amount).toFixed(2)} ETH</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
