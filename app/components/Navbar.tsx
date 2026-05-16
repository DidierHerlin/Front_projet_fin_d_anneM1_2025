"use client";

import Link from "next/link";
import { UserMenu } from "./UserMenu";
import { useAuth } from "@/contexts/AuthContext";
import { Bell } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === 'scolarite'; // Correction: 'scolarite' au lieu de 'admin'
  const [notifCount, setNotifCount] = useState(3);

  return (
    <>
      {/* NAVBAR FIXE EN HAUT */}
      <nav className="fixed top-0 left-0 right-0 w-full bg-white shadow-md px-6 py-4 flex items-center justify-between z-50">

        {/* LOGO */}
         <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Logo" className="h-10 w-10" />
          <h1 className="text-xl font-bold">École Nationale d'informatique</h1>
        </div>

        {/* MENUS */}
        <div className="flex gap-8 text-gray-700 font-medium">
          {isAdmin ? (
            <Link href="/scolarite" className="hover:text-green-700 transition-colors">
              Tableau de bord
            </Link>
          ) : (
            <>
              {
              <Link href="/" className="hover:text-green-700 transition-colors">
                Acceuil
              </Link>
              /* <Link href="/demandes/releves" className="hover:text-green-700 transition-colors">
                Relevé de note
              </Link>
              <Link href="/demandes/attestations" className="hover:text-green-700 transition-colors">
                Attestation
              </Link>
              <Link href="/demandes/certificats" className="hover:text-green-700 transition-colors">
                Certificat
              </Link> */}
            </>
          )}
        </div>

        {/* NOTIFICATIONS + USER MENU */}
        <div className="flex items-center gap-4">
          {/* ICONE NOTIFICATIONS */}
          <Link href="/notifications" className="relative">
            <Bell 
              size={35} 
              className="text-gray-700 hover:text-green-700 transition-colors cursor-pointer"
            />
            {/* Badge de compteur */}
            {notifCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                {notifCount > 9 ? '9+' : notifCount}
              </span>
            )}
          </Link>

          {/* USER MENU */}
          <UserMenu />
        </div>
      </nav>

      {/* ESPACEUR POUR COMPENSER LA NAVBAR FIXE */}
      <div className="h-[72px]"></div>
    </>
  );
}