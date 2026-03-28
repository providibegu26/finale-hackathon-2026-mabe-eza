import React, { useEffect, useState, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Header } from "../components/Header";
import { Sidebar } from "../components/Sidebar";
import { AIControlCard } from "../components/AIControlCard";
import { KPICards } from "../components/KPICards";
import { TransactionsTable } from "../components/TransactionsTable";
import { RiskInsightsPanel } from "../components/RiskInsightsPanel";
import { Users } from "./Users";
import { UserDetail } from "./UserDetail";
import { Notifications } from "./Notifications";
import { TransactionDetail } from "./TransactionDetail";
import { ReviewsQueue } from "./ReviewsQueue";
import {
  getTransactions,
  retrainModel,
  getAiStats,
  getDisputeStats,
} from "../services/api";
import { subscribeToTransactions } from "../services/socket";
import { normalizeTransaction } from "../utils/transactions";

export function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [txLoading, setTxLoading] = useState(false);
  const [txError, setTxError] = useState(null);

  const [aiStats, setAiStats] = useState(null);
  const [disputeStats, setDisputeStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState(null);

  const [retrainLoading, setRetrainLoading] = useState(false);
  const [retrainError, setRetrainError] = useState(null);
  const [retrainMessage, setRetrainMessage] = useState(null);

  const loadDashboardStats = useCallback(async () => {
    setStatsLoading(true);
    setStatsError(null);
    try {
      const [ai, disp] = await Promise.all([getAiStats(), getDisputeStats()]);
      setAiStats(ai);
      setDisputeStats(disp);
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : "Impossible de charger les statistiques.";
      setStatsError(msg);
      setAiStats(null);
      setDisputeStats(null);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadTransactions = useCallback(async (page = 1) => {
    setTxLoading(true);
    setTxError(null);
    try {
      const response = await getTransactions({ page, pageSize: 20 });
      setTransactions((response.items || []).map(normalizeTransaction));
      setPagination(response.pagination || null);
    } catch (e) {
      setTxError(
        e instanceof Error ? e.message : "Impossible de charger les transactions."
      );
    } finally {
      setTxLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardStats();
    loadTransactions(1);
  }, [loadDashboardStats, loadTransactions]);

  useEffect(() => {
    let unsubscribe;
    subscribeToTransactions((tx) => {
      if (!tx || !tx.id) return;
      setTransactions((current) => {
        const existingIndex = current.findIndex((t) => t.id === tx.id);
        if (existingIndex >= 0) {
          const copy = [...current];
          copy[existingIndex] = normalizeTransaction({
            ...copy[existingIndex],
            ...tx,
          });
          return copy;
        }
        return [normalizeTransaction(tx), ...current].slice(0, 20);
      });
    })
      .then((unsub) => {
        unsubscribe = unsub;
      })
      .catch(() => {});

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const handleRetrain = async () => {
    setRetrainLoading(true);
    setRetrainError(null);
    setRetrainMessage(null);
    try {
      const res = await retrainModel();
      setRetrainMessage(res.message || "Ré-entrainement IA déclenché.");
      loadDashboardStats();
    } catch (e) {
      setRetrainError(
        e instanceof Error
          ? e.message
          : "Erreur lors du déclenchement du ré-entrainement."
      );
    } finally {
      setRetrainLoading(false);
    }
  };

  const handlePageChange = (page) => {
    loadTransactions(page);
  };

  const path = location.pathname;
  const isUsersRoute = path === "/users";
  const isUserDetailRoute = path.startsWith("/users/") && path !== "/users";
  const isNotificationsRoute = path === "/notifications";
  const isTransactionsListRoute = path === "/transactions";
  const isTransactionDetailRoute = /^\/transactions\/[^/]+$/.test(path);
  const isReviewsRoute = path === "/reviews";

  let activePage = "dashboard";
  if (isUsersRoute || isUserDetailRoute) activePage = "users";
  else if (isNotificationsRoute) activePage = "notifications";
  else if (isTransactionsListRoute || isTransactionDetailRoute) activePage = "transactions";
  else if (isReviewsRoute) activePage = "reviews";

  const isHomeDashboard = path === "/";

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        backgroundColor: "#E0E0E0",
      }}
    >
      <Sidebar
        activePage={activePage}
        onNavigate={(page) => {
          const routes = {
            dashboard: "/",
            transactions: "/transactions",
            reviews: "/reviews",
            notifications: "/notifications",
            users: "/users",
          };
          navigate(routes[page] ?? "/");
        }}
      />
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          height: "100vh",
          overflow: "hidden",
        }}
      >
        <Header />
        <main
          className={isHomeDashboard ? "main-shell main-shell--home" : "main-shell"}
          style={{
            flex: 1,
            minHeight: 0,
            padding: 24,
            display: "flex",
            flexDirection: "column",
            gap: 24,
            overflowX: "hidden",
          }}
        >
          {isTransactionDetailRoute ? (
            <TransactionDetail />
          ) : isUserDetailRoute ? (
            <UserDetail />
          ) : isNotificationsRoute ? (
            <Notifications />
          ) : isTransactionsListRoute ? (
            <div
              style={{
                flex: 1,
                minWidth: 0,
                width: "100%",
                minHeight: "min(70vh, 720px)",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <TransactionsTable
                data={transactions}
                pagination={pagination}
                loading={txLoading}
                error={txError}
                heading="Toutes les transactions"
                onRetry={() => loadTransactions(pagination?.page || 1)}
                onPageChange={handlePageChange}
                onRowClick={(tx) => navigate(`/transactions/${tx.id}`)}
              />
            </div>
          ) : isReviewsRoute ? (
            <ReviewsQueue />
          ) : isUsersRoute ? (
            <Users
              onUserClick={(id) => {
                navigate(`/users/${id}`);
              }}
            />
          ) : (
            <div className="dashboard-home">
              <div className="dashboard-home__kpi">
                <KPICards
                  aiStats={aiStats}
                  disputeStats={disputeStats}
                  loading={statsLoading}
                  error={statsError}
                  onRetry={loadDashboardStats}
                />
              </div>

              <div className="dashboard-home__ai">
                <AIControlCard
                  onRetrain={handleRetrain}
                  loading={retrainLoading}
                  lastMessage={retrainMessage}
                  error={retrainError}
                />
              </div>

              <div className="main-content">
                <div className="dashboard-home__col">
                  <TransactionsTable
                    data={transactions}
                    pagination={pagination}
                    loading={txLoading}
                    error={txError}
                    onRetry={() => loadTransactions(pagination?.page || 1)}
                    onPageChange={handlePageChange}
                  />
                </div>
                <div className="dashboard-home__col">
                  <RiskInsightsPanel
                    aiStats={aiStats}
                    disputeStats={disputeStats}
                  />
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
