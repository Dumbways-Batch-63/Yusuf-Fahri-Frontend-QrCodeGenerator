"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { MousePointer2, Link as LinkIcon, BarChart3 } from "lucide-react";
import Sidebar from "@/app/components/dashboard/Sidebar";
import Header from "@/app/components/dashboard/Header";

const API_URL = "http://localhost:4000/api/v1";
const COLORS = ["#0c3ebe", "#3b82f6", "#60a5fa", "#93c5fd", "#bfdbfe"];

interface LinkItem {
  shortUrl: string;
  clickCount: number;
  // tambahkan properti lain jika perlu
}

interface StatsResponse {
  totalLinks: number;
  totalClicks?: {
    _sum?: {
      clickCount: number;
    };
  };
  data: LinkItem[];
}

interface ChartData {
  name: string;
  clicks: number;
  [key: string]: string | number | undefined;
}

export default function AnalyticsPage() {
  const [linksData, setLinksData] = useState<ChartData[]>([]);
  const [stats, setStats] = useState({ totalClicks: 0, totalLinks: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) return;

      try {
        // Tentukan tipe kembalian axios di sini <StatsResponse>
        const res = await axios.get<StatsResponse>(`${API_URL}/links`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = res.data;
        const clicks = data.totalClicks?._sum?.clickCount ?? 0;

        setStats({
          totalLinks: data.totalLinks || 0,
          totalClicks: clicks,
        });

        // Sekarang kita tidak butuh 'any' lagi karena TS sudah tahu tipe data 'item'
        const topLinks = (data.data || [])
          .sort((a, b) => b.clickCount - a.clickCount) // a dan b otomatis bertipe LinkItem
          .slice(0, 5)
          .map((item) => ({
            name: item.shortUrl.split("/").pop() || "",
            clicks: item.clickCount,
          }));

        setLinksData(topLinks);
      } catch (error) {
        console.error("Gagal mengambil statistik:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-[#f4f6fa]">
      <Sidebar />
      <div className="md:ml-64">
        <Header />
        <main className="p-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-slate-800">Analytics Overview</h1>
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl border shadow-sm flex items-center gap-4">
              <div className="p-4 bg-blue-50 rounded-lg text-blue-600">
                <MousePointer2 className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Total Lifetime Clicks</p>
                <h3 className="text-3xl font-bold text-slate-800">{stats.totalClicks.toLocaleString()}</h3>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl border shadow-sm flex items-center gap-4">
              <div className="p-4 bg-green-50 rounded-lg text-green-600">
                <LinkIcon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Total Links Created</p>
                <h3 className="text-3xl font-bold text-slate-800">{stats.totalLinks}</h3>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Bar Chart: Top Links */}
            <div className="bg-white p-6 rounded-xl border shadow-sm">
              <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-blue-600" /> Top 5 Performing Links
              </h3>
              <div className="h-80 w-full">
                {linksData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={linksData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={80} />
                      <Tooltip cursor={{ fill: "#f8fafc" }} />
                      <Bar dataKey="clicks" fill="#0c3ebe" radius={[0, 4, 4, 0]} barSize={30} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-400">Belum ada data klik</div>
                )}
              </div>
            </div>

            {/* Pie Chart: Click Share */}
            <div className="bg-white p-6 rounded-xl border shadow-sm">
              <h3 className="font-bold text-slate-800 mb-6">Click Distribution</h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={linksData} dataKey="clicks" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80}>
                      {linksData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
