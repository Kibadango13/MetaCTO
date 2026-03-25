"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Pagination,
  Paper,
  Select,
  Skeleton,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import WhatshotIcon from "@mui/icons-material/Whatshot";
import NewReleasesIcon from "@mui/icons-material/NewReleases";
import PersonIcon from "@mui/icons-material/Person";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import ThumbDownOutlinedIcon from "@mui/icons-material/ThumbDownOutlined";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import DownloadIcon from "@mui/icons-material/Download";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import TipsAndUpdatesIcon from "@mui/icons-material/TipsAndUpdates";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CloseIcon from "@mui/icons-material/Close";

import DynamicDeleteModal from "@/components/Global/Admin/DynamicDeleteModal";
import VoteButton from "@/components/Feature/VoteButton";
import { useToggleVote } from "@/services/SecureRestService/vote/vote-service.hooks";
import StatusBadge from "@/components/Feature/StatusBadge";
import CategoryTag from "@/components/Feature/CategoryTag";
import FeatureForm from "./FeatureForm";
import { useWebSocket } from "@/hooks/useWebSocket";
import {
  useGetFeatures,
  useDeleteFeature,
  useGetStats,
} from "@/services/SecureRestService/feature/feature-service.hooks";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import { useAppDispatch, useAppSelector } from "@/redux/store";
import { openDrawer } from "@/redux/features/GlobalSlidingPane";
import { CategoryEnum, Feature, FeatureFilters, PaginatedResponse, Stats, StatusEnum } from "@/types/global.types";
import { CATEGORIES, STATUSES, API_BASE_URL, COLORS } from "@/util/constants";
import { sanitizeHtml } from "@/util/sanitize";

const CommentSection = dynamic(() => import("@/components/Feature/CommentSection"), { ssr: false });

type RightPanel = "empty" | "detail" | "create" | "dashboard";

export default function FeaturesLayout() {
  // WebSocket for real-time updates
  useWebSocket();

  const dispatch = useAppDispatch();
  const currentUser = useAppSelector((state) => state.user.user);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [rightPanel, setRightPanel] = useState<RightPanel>("empty");
  const [currentTab, setCurrentTab] = useState("all");
  const [filters, setFilters] = useState<FeatureFilters>({ page: 1, limit: 20, sort_by: "newest" });
  const [searchInput, setSearchInput] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const searchParams = useSearchParams();
  

  const { data, isLoading } = useGetFeatures(filters);
  const { data: stats } = useGetStats();

  // Read ?idea= from URL on mount
  useEffect(() => {
    const ideaId = searchParams.get("idea");
    if (ideaId) {
      setSelectedId(parseInt(ideaId, 10));
      setRightPanel("detail");
    }
  }, [searchParams]);

  // Listen for navigation events from WebSocket toasts
  useEffect(() => {
    const handler = (e: Event) => {
      const id = (e as CustomEvent).detail?.id;
      if (id) {
        setSelectedId(id);
        setRightPanel("detail");
      }
    };
    window.addEventListener("idea-navigate", handler);
    return () => window.removeEventListener("idea-navigate", handler);
  }, []);
  const deleteFeature = useDeleteFeature();

  const selectedFeature = data?.items.find((f) => f.id === selectedId) || null;

  const handleSelectIdea = useCallback((id: number) => {
    setSelectedId(id);
    setRightPanel("detail");
    // Update URL without full navigation
    const url = new URL(window.location.href);
    url.searchParams.set("idea", String(id));
    window.history.replaceState({}, "", url.toString());
  }, []);

  const handleNewIdea = () => {
    setSelectedId(null);
    setRightPanel("create");
    clearIdeaUrl();
  };

  const clearIdeaUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete("idea");
    window.history.replaceState({}, "", url.toString());
  };

  const handleBack = () => {
    setSelectedId(null);
    setRightPanel("empty");
    clearIdeaUrl();
  };
  const handleSearch = () => setFilters((p) => ({ ...p, search: searchInput || undefined, page: 1 }));

  const handleTabChange = (_: unknown, value: string) => {
    setCurrentTab(value);
    setSelectedId(null);
    if (value === "dashboard") { setRightPanel("dashboard"); return; }
    setRightPanel("empty");
    if (value === "popular") setFilters((p) => ({ ...p, sort_by: "votes", mine: undefined, category: undefined, page: 1 }));
    else if (value === "newest") setFilters((p) => ({ ...p, sort_by: "newest", mine: undefined, category: undefined, page: 1 }));
    else if (value === "mine") setFilters((p) => ({ ...p, mine: true, sort_by: "newest", category: undefined, page: 1 }));
    else if (value === "by-category") setShowFilters(true);
    else setFilters((p) => ({ ...p, sort_by: "newest", mine: undefined, category: undefined, status: undefined, page: 1 }));
  };

  const activeFilterCount = (filters.category ? 1 : 0) + (filters.status ? 1 : 0) + (filters.search ? 1 : 0);
  const clearFilters = () => { setFilters({ page: 1, limit: 20, sort_by: "newest" }); setSearchInput(""); setCurrentTab("all"); };

  return (
    <Box sx={{ display: "flex", gap: 0, minHeight: "calc(100vh - 100px)" }}>
      {/* ===== LEFT PANEL — lighter grey background ===== */}
      <Box
        sx={{
          width: { xs: rightPanel !== "empty" ? 0 : "100%", md: 420 },
          minWidth: { md: 420 },
          display: { xs: rightPanel !== "empty" ? "none" : "flex", md: "flex" },
          flexDirection: "column",
          bgcolor: "#f1f5f9",
          borderRadius: { md: 3 },
          p: 2,
          mr: { md: 3 },
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5" fontWeight={800}>Feature Board</Typography>
          <Button variant="contained" size="small" startIcon={<AddCircleOutlineIcon />} onClick={handleNewIdea}
            sx={{ borderRadius: 2 }}>
            New Idea
          </Button>
        </Box>

        <Tabs value={currentTab} onChange={handleTabChange} variant="scrollable" scrollButtons="auto"
          sx={{
            minHeight: 36, mb: 1.5,
            "& .MuiTab-root": { minHeight: 36, textTransform: "none", fontWeight: 600, fontSize: 12, px: 1.5 },
            "& .MuiTabs-indicator": { height: 3, borderRadius: 2 },
          }}>
          <Tab value="dashboard" icon={<DashboardOutlinedIcon sx={{ fontSize: 14 }} />} iconPosition="start" label="Dashboard" />
          <Tab value="all" label="All Ideas" />
          <Tab value="popular" icon={<WhatshotIcon sx={{ fontSize: 14 }} />} iconPosition="start" label="Top" />
          <Tab value="newest" icon={<NewReleasesIcon sx={{ fontSize: 14 }} />} iconPosition="start" label="Latest" />
          <Tab value="mine" icon={<PersonIcon sx={{ fontSize: 14 }} />} iconPosition="start" label="My Ideas" />
        </Tabs>

        <Box display="flex" gap={1} mb={1.5}>
          <TextField fullWidth size="small" placeholder="Search ideas..."
            value={searchInput} onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()} onBlur={handleSearch}
            sx={{ bgcolor: "white", borderRadius: 2, "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 18 }} color="action" /></InputAdornment> }} />
          <IconButton size="small" onClick={() => setShowFilters(!showFilters)}
            sx={{ bgcolor: showFilters ? "primary.main" : "white", color: showFilters ? "white" : "text.secondary", borderRadius: 2, "&:hover": { bgcolor: showFilters ? "primary.dark" : "grey.100" } }}>
            <FilterListIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>

        {showFilters && (
          <Box display="flex" gap={1} mb={1.5} flexWrap="wrap">
            <FormControl size="small" sx={{ minWidth: 100, flex: 1 }}>
              <InputLabel>Category</InputLabel>
              <Select value={filters.category || ""} label="Category" sx={{ bgcolor: "white" }}
                onChange={(e) => setFilters((p) => ({ ...p, category: (e.target.value as CategoryEnum) || undefined, page: 1 }))}>
                <MenuItem value=""><em>All</em></MenuItem>
                {CATEGORIES.map((c) => <MenuItem key={c.value} value={c.value}>{c.label}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 100, flex: 1 }}>
              <InputLabel>Status</InputLabel>
              <Select value={filters.status || ""} label="Status" sx={{ bgcolor: "white" }}
                onChange={(e) => setFilters((p) => ({ ...p, status: (e.target.value as StatusEnum) || undefined, page: 1 }))}>
                <MenuItem value=""><em>All</em></MenuItem>
                {STATUSES.map((s) => <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>)}
              </Select>
            </FormControl>
            {activeFilterCount > 0 && <Chip label="Clear" onDelete={clearFilters} size="small" color="primary" variant="outlined" />}
          </Box>
        )}

        <Box sx={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 1 }}>
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} variant="rounded" height={85} sx={{ borderRadius: 2 }} />)
          ) : data?.items.length === 0 ? (
            <Box textAlign="center" py={8}>
              <TipsAndUpdatesIcon sx={{ fontSize: 56, color: "#fbbf24", mb: 1 }} />
              <Typography variant="body1" fontWeight={600} color="text.secondary">No ideas yet</Typography>
              <Typography variant="body2" color="text.disabled" mb={2}>Be the first to share!</Typography>
              <Button variant="contained" size="small" startIcon={<AddCircleOutlineIcon />} onClick={handleNewIdea}>Submit Idea</Button>
            </Box>
          ) : (
            data?.items.map((f) => (
              <IdeaListItem
                key={f.id}
                feature={f}
                isSelected={selectedId === f.id}
                isOwn={currentUser?.id === f.author.id}
                onClick={() => handleSelectIdea(f.id)}
                onCommentClick={() => handleSelectIdea(f.id)}
              />
            ))
          )}
        </Box>

        {data && data.pages > 1 && (
          <Box display="flex" justifyContent="center" mt={1.5}>
            <Pagination size="small" count={data.pages} page={filters.page || 1}
              onChange={(_, page) => setFilters((p) => ({ ...p, page }))} color="primary" />
          </Box>
        )}
      </Box>

      {/* ===== RIGHT PANEL — white background ===== */}
      <Box sx={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {rightPanel === "dashboard" ? (
          /* ---- Dashboard ---- */
          <DashboardPanel stats={stats} data={data} />
        ) : rightPanel === "create" ? (
          <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
              <Typography variant="h5" fontWeight={800}>Submit Your Idea</Typography>
              <IconButton onClick={() => setRightPanel("empty")} sx={{ color: "text.secondary" }}><CloseIcon /></IconButton>
            </Box>
            <FeatureForm onSuccess={() => setRightPanel("empty")} />
          </Box>
        ) : rightPanel === "detail" && selectedFeature ? (
          <IdeaDetail
            feature={selectedFeature}
            currentUser={currentUser}
            onBack={handleBack}
            onEdit={() => {
              dispatch(openDrawer({
                title: "Edit Feature",
                mode: "edit",
                editData: {
                  id: selectedFeature.id,
                  title: selectedFeature.title,
                  description: selectedFeature.description,
                  category: selectedFeature.category,
                },
              }));
              setRightPanel("create");
            }}
            onDelete={() => setDeleteId(selectedFeature.id)}
          />
        ) : (
          <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" flex={1} py={8}>
            <TipsAndUpdatesIcon sx={{ fontSize: 120, color: "#fbbf24", opacity: 0.4, mb: 3 }} />
            <Typography variant="h4" fontWeight={800} color="text.disabled">Select an idea</Typography>
            <Typography variant="body1" color="text.disabled" mt={1}>Click on any idea from the list, or create a new one</Typography>
          </Box>
        )}
      </Box>

      <DynamicDeleteModal open={deleteId !== null} title="Delete Feature"
        message="This will permanently remove this feature, votes, and comments."
        onConfirm={() => { if (deleteId) deleteFeature.mutate(deleteId, { onSuccess: () => { setDeleteId(null); handleBack(); } }); }}
        onCancel={() => setDeleteId(null)} loading={deleteFeature.isPending} />
    </Box>
  );
}

/** Compact idea card for left panel — clickable votes */
function IdeaListItem({ feature, isSelected, isOwn, onClick, onCommentClick }: {
  feature: Feature; isSelected: boolean; isOwn: boolean;
  onClick: () => void; onCommentClick: () => void;
}) {
  const toggleVote = useToggleVote();

  const handleVote = (voteType: number) => (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOwn) return;
    toggleVote.mutate({ featureId: feature.id, voteType });
  };

  return (
    <Paper onClick={onClick} elevation={0}
      sx={{
        p: 1.5, borderRadius: 2, cursor: "pointer",
        border: isSelected ? "2px solid" : "1px solid",
        borderColor: isSelected
          ? (isOwn ? COLORS.PRIMARY : feature.user_vote === 1 ? COLORS.VOTE_UP : feature.user_vote === -1 ? COLORS.VOTE_DOWN : "primary.main")
          : "transparent",
        borderLeft: "6px solid",
        borderLeftColor: isOwn
          ? COLORS.PRIMARY
          : feature.user_vote === 1
            ? COLORS.VOTE_UP
            : feature.user_vote === -1
              ? COLORS.VOTE_DOWN
              : "#e2e8f0",
        bgcolor: isSelected
          ? (isOwn ? "#f5f3ff" : feature.user_vote === 1 ? "#f0fdf4" : feature.user_vote === -1 ? COLORS.VOTE_DOWN_BG : COLORS.PRIMARY_BG)
          : "white",
        boxShadow: isSelected ? "0 2px 12px rgba(99,102,241,0.15)" : "0 1px 3px rgba(0,0,0,0.04)",
        transition: "all 0.2s ease",
        "&:hover": { boxShadow: "0 2px 8px rgba(0,0,0,0.08)", borderColor: isSelected ? "primary.main" : "grey.300" },
        animation: "fadeIn 0.3s ease",
        "@keyframes fadeIn": { from: { opacity: 0, transform: "translateY(8px)" }, to: { opacity: 1, transform: "translateY(0)" } },
      }}>
      <Box display="flex" alignItems="center" gap={1} mb={0.5}>
        <Typography variant="subtitle2" fontWeight={700} noWrap sx={{ flex: 1, fontSize: 14 }}>{feature.title}</Typography>
        {isOwn && (
          <Chip label="You" size="small" sx={{ height: 18, fontSize: 10, fontWeight: 700, bgcolor: "primary.main", color: "white" }} />
        )}
        <StatusBadge status={feature.status} />
      </Box>

      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5, lineHeight: 1.4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(feature.description.replace(/<[^>]*>/g, " ").slice(0, 100)) }} />

      {/* Author line */}
      <Typography variant="caption" color="text.disabled" sx={{ display: "block", mb: 1, fontSize: 10 }}>
        by {feature.author.username}
      </Typography>

      <Box display="flex" alignItems="center" gap={1}>
        <CategoryTag category={feature.category} />

        {/* Clickable upvote */}
        <Box onClick={handleVote(1)} display="flex" alignItems="center" gap={0.3}
          sx={{
            cursor: isOwn ? "default" : "pointer", opacity: isOwn ? 0.35 : 1,
            borderRadius: 1, px: 0.5, py: 0.15,
            bgcolor: feature.user_vote === 1 ? "rgba(16,185,129,0.1)" : "transparent",
            "&:hover": isOwn ? {} : { bgcolor: "rgba(16,185,129,0.08)" },
            transition: "all 0.15s",
          }}>
          {feature.user_vote === 1
            ? <ThumbUpIcon sx={{ fontSize: 14, color: COLORS.VOTE_UP }} />
            : <ThumbUpOutlinedIcon sx={{ fontSize: 14, color: COLORS.VOTE_UP, opacity: 0.5 }} />}
          <Typography variant="caption" fontWeight={700} color={feature.user_vote === 1 ? COLORS.VOTE_UP : "text.secondary"}>
            {feature.upvotes ?? 0}
          </Typography>
        </Box>

        {/* Clickable downvote — RED */}
        <Box onClick={handleVote(-1)} display="flex" alignItems="center" gap={0.3}
          sx={{
            cursor: isOwn ? "default" : "pointer", opacity: isOwn ? 0.35 : 1,
            borderRadius: 1, px: 0.5, py: 0.15,
            bgcolor: feature.user_vote === -1 ? "rgba(239,68,68,0.1)" : "transparent",
            "&:hover": isOwn ? {} : { bgcolor: "rgba(239,68,68,0.08)" },
            transition: "all 0.15s",
          }}>
          {feature.user_vote === -1
            ? <ThumbDownIcon sx={{ fontSize: 14, color: COLORS.VOTE_DOWN }} />
            : <ThumbDownOutlinedIcon sx={{ fontSize: 14, color: COLORS.VOTE_DOWN, opacity: 0.5 }} />}
          <Typography variant="caption" fontWeight={700} color={feature.user_vote === -1 ? "error.main" : "text.secondary"}>
            {feature.downvotes ?? 0}
          </Typography>
        </Box>

        {/* Comment click */}
        <Box display="flex" alignItems="center" gap={0.3} onClick={(e) => { e.stopPropagation(); onCommentClick(); }}
          sx={{ cursor: "pointer", borderRadius: 1, px: 0.5, py: 0.15, "&:hover": { bgcolor: "rgba(0,0,0,0.04)" } }}>
          <ChatBubbleOutlineIcon sx={{ fontSize: 14, color: "text.disabled" }} />
          <Typography variant="caption" color="text.secondary">{feature.comment_count}</Typography>
        </Box>

        <Box flex={1} />
        <Avatar sx={{ width: 18, height: 18, fontSize: 9, bgcolor: "primary.light" }}>
          {feature.author.username.charAt(0).toUpperCase()}
        </Avatar>
      </Box>
    </Paper>
  );
}

/** Full detail view — cohesive layout */
function IdeaDetail({ feature, currentUser, onBack, onEdit, onDelete }: {
  feature: Feature;
  currentUser: { id: number; role: string } | null;
  onBack: () => void; onEdit: () => void; onDelete: () => void;
}) {
  const canModify = currentUser && (currentUser.id === feature.author.id || currentUser.role === "admin");
  const isOwn = currentUser?.id === feature.author.id;
  

  return (
    <Box sx={{ flex: 1, overflowY: "auto" }}>
      <Box display={{ xs: "flex", md: "none" }} mb={1}>
        <Button startIcon={<ArrowBackIcon />} onClick={onBack} size="small">Back</Button>
      </Box>

      {/* ---- Main card: stats + title + description + badges ---- */}
      <Paper variant="outlined" sx={{ borderRadius: 3, mb: 2.5 }}>
        <Box sx={{ p: 3 }}>
          {/* Title + actions */}
          <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={2} mb={1.5}>
            <Typography variant="h4" fontWeight={800} lineHeight={1.2}>{feature.title}</Typography>
            {canModify && (
              <Box display="flex" gap={0.5} flexShrink={0}>
                <Tooltip title="Edit"><IconButton size="small" onClick={onEdit} sx={{ color: "primary.main" }}><EditIcon fontSize="small" /></IconButton></Tooltip>
                <Tooltip title="Delete"><IconButton size="small" onClick={onDelete} color="error"><DeleteIcon fontSize="small" /></IconButton></Tooltip>
              </Box>
            )}
          </Box>

          {/* Stats — inside card, above description */}
          <Box display="flex" alignItems="center" gap={3} mb={2}>
            <Box display="flex" alignItems="center" gap={0.75} sx={{ bgcolor: COLORS.VOTE_UP_BG, px: 1.5, py: 0.5, borderRadius: 1.5 }}>
              <ThumbUpIcon sx={{ fontSize: 20, color: COLORS.VOTE_UP }} />
              <Typography variant="h6" fontWeight={900} color={COLORS.VOTE_UP}>{feature.upvotes ?? 0}</Typography>
              <Typography variant="caption" fontWeight={600} color={COLORS.VOTE_UP} sx={{ opacity: 0.7 }}>Likes</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={0.75} sx={{ bgcolor: COLORS.VOTE_DOWN_BG, px: 1.5, py: 0.5, borderRadius: 1.5 }}>
              <ThumbDownIcon sx={{ fontSize: 20, color: COLORS.VOTE_DOWN }} />
              <Typography variant="h6" fontWeight={900} color={COLORS.VOTE_DOWN}>{feature.downvotes ?? 0}</Typography>
              <Typography variant="caption" fontWeight={600} color={COLORS.VOTE_DOWN} sx={{ opacity: 0.7 }}>Dislikes</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={0.75} sx={{ bgcolor: COLORS.PRIMARY_BG, px: 1.5, py: 0.5, borderRadius: 1.5 }}>
              <ChatBubbleOutlineIcon sx={{ fontSize: 20, color: COLORS.PRIMARY }} />
              <Typography variant="h6" fontWeight={900} color={COLORS.PRIMARY}>{feature.comment_count}</Typography>
              <Typography variant="caption" fontWeight={600} color={COLORS.PRIMARY} sx={{ opacity: 0.7 }}>Comments</Typography>
            </Box>
          </Box>

          {/* Description */}
          <Box sx={{
            mb: 2, lineHeight: 1.8, fontSize: 15,
            "& p": { mb: 1 }, "& ul, & ol": { pl: 3, mb: 1 },
            "& a": { color: "primary.main" },
            "& blockquote": { borderLeft: "4px solid", borderColor: "primary.main", pl: 2, my: 1, color: "text.secondary", fontStyle: "italic" },
            "& code": { bgcolor: "grey.100", borderRadius: 0.5, px: 0.75, fontSize: 14, fontFamily: "monospace" },
            "& pre": { bgcolor: "#1e293b", color: "#e2e8f0", borderRadius: 2, p: 2, my: 1, overflow: "auto" },
          }} dangerouslySetInnerHTML={{ __html: sanitizeHtml(feature.description) }} />

          {/* Badges + author — below description (no status label) */}
          <Box display="flex" alignItems="center" gap={1} flexWrap="wrap" mt={1}>
            <CategoryTag category={feature.category} size="medium" />
            <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
            <Avatar sx={{ width: 20, height: 20, fontSize: 10, bgcolor: "primary.main" }}>
              {feature.author.username.charAt(0).toUpperCase()}
            </Avatar>
            <Typography variant="body2" fontWeight={600}>{feature.author.username}</Typography>
            <Typography variant="caption" color="text.disabled">
              {new Date(feature.created_at).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
            </Typography>
          </Box>

          {/* Attachments — inside the card */}
          {feature.attachments && feature.attachments.length > 0 && (
            <Box mt={2}>
              <Typography variant="caption" fontWeight={700} color="text.secondary" display="flex" alignItems="center" gap={0.5} mb={0.5}>
                <AttachFileIcon sx={{ fontSize: 16 }} /> Attachments
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={0.5}>
                {feature.attachments.map((a) => (
                  <Chip key={a.id} label={a.filename} icon={<DownloadIcon sx={{ fontSize: 14 }} />}
                    component="a" href={`${API_BASE_URL}${a.url}`} target="_blank" clickable variant="outlined" size="small" />
                ))}
              </Box>
            </Box>
          )}

          {/* Vote buttons */}
          {!isOwn && (
            <Box mt={2}>
              <VoteButton featureId={feature.id} upvotes={feature.upvotes ?? 0} downvotes={feature.downvotes ?? 0} userVote={feature.user_vote ?? null} />
            </Box>
          )}
        </Box>
      </Paper>

      <Divider sx={{ my: 2 }} />

      {/* ---- Comments ---- */}
      <Typography variant="subtitle1" fontWeight={700} mb={2}>
        Comments ({feature.comment_count})
      </Typography>
      <CommentSection featureId={feature.id} />
    </Box>
  );
}

/** Dashboard panel — weather widget style stats + recent ideas with actions */
function DashboardPanel({ stats, data }: { stats: Stats | undefined; data: PaginatedResponse<Feature> | undefined }) {
  return (
    <Box>
      <Typography variant="h4" fontWeight={800} mb={3}>Dashboard</Typography>

      {/* Stat cards — icon left, number right */}
      <Box display="flex" flexDirection="column" gap={1.5} mb={4}>
        {[
          { label: "Total Ideas", value: stats?.total_features ?? 0, color: COLORS.PRIMARY, bgcolor: COLORS.PRIMARY_BG, icon: <TipsAndUpdatesIcon /> },
          { label: "Total Votes", value: stats?.total_votes ?? 0, color: COLORS.VOTE_UP, bgcolor: COLORS.VOTE_UP_BG, icon: <ThumbUpIcon /> },
          { label: "Total Comments", value: stats?.total_comments ?? 0, color: COLORS.SCORE, bgcolor: "#fffbeb", icon: <ChatBubbleOutlineIcon /> },
        ].map((s) => (
          <Paper key={s.label} elevation={0} sx={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            p: 2, borderRadius: 2.5, bgcolor: s.bgcolor,
            borderLeft: "5px solid", borderLeftColor: s.color,
          }}>
            <Box display="flex" alignItems="center" gap={1.5}>
              <Box sx={{ color: s.color, display: "flex" }}>{s.icon}</Box>
              <Typography variant="body1" fontWeight={700} color="text.primary">{s.label}</Typography>
            </Box>
            <Typography variant="h4" fontWeight={900} sx={{ color: s.color }}>
              {s.value}
            </Typography>
          </Paper>
        ))}
      </Box>

      {/* Top categories */}
      {stats?.top_categories && stats.top_categories.length > 0 && (
        <Box mb={4}>
          <Typography variant="h6" fontWeight={700} mb={2}>Top Categories</Typography>
          <Box display="flex" gap={1} flexWrap="wrap">
            {stats.top_categories.map((cat) => (
              <Chip key={cat.category} label={`${cat.category} (${cat.count})`}
                sx={{ fontWeight: 600, fontSize: 13 }} color="primary" variant="outlined" />
            ))}
          </Box>
        </Box>
      )}

      {/* Recent ideas — with edit/delete for own */}
      {data && data.items.length > 0 && (
        <Box>
          <Typography variant="h6" fontWeight={700} mb={2}>Recent Ideas</Typography>
          <Box display="flex" flexDirection="column" gap={1}>
            {data.items.slice(0, 8).map((f) => (
              <DashboardIdeaRow key={f.id} feature={f} />
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
}

/** Dashboard row — shows idea with edit/delete if own */
function DashboardIdeaRow({ feature }: { feature: Feature }) {
  const currentUser = useAppSelector((state) => state.user.user);
  const isOwn = currentUser?.id === feature.author.id;
  const deleteFeature = useDeleteFeature();

  return (
    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, display: "flex", alignItems: "center", gap: 2,
      borderLeft: isOwn ? "4px solid" : undefined, borderLeftColor: isOwn ? "primary.main" : undefined,
    }}>
      <Box flex={1} minWidth={0}>
        <Box display="flex" alignItems="center" gap={1}>
          <Typography variant="subtitle2" fontWeight={700} noWrap>{feature.title}</Typography>
          {isOwn && <Chip label="You" size="small" sx={{ height: 18, fontSize: 10, fontWeight: 700, bgcolor: "primary.main", color: "white" }} />}
        </Box>
        <Box display="flex" alignItems="center" gap={1} mt={0.5}>
          <StatusBadge status={feature.status} />
          <CategoryTag category={feature.category} />
          <Typography variant="caption" color="text.disabled">by {feature.author.username}</Typography>
        </Box>
      </Box>
      <Box display="flex" alignItems="center" gap={1.5} flexShrink={0}>
        <Box textAlign="center">
          <Typography variant="body2" fontWeight={800} color="primary.main">{feature.upvotes ?? 0}</Typography>
          <Typography variant="caption" color="text.disabled">votes</Typography>
        </Box>
        <Box textAlign="center">
          <Typography variant="body2" fontWeight={800} color="#f59e0b">{feature.comment_count}</Typography>
          <Typography variant="caption" color="text.disabled">comments</Typography>
        </Box>
        {isOwn && (
          <Box display="flex" gap={0.25}>
            <Tooltip title="Edit"><IconButton size="small" sx={{ color: "primary.main" }}><EditIcon sx={{ fontSize: 16 }} /></IconButton></Tooltip>
            <Tooltip title="Delete"><IconButton size="small" color="error"
              onClick={() => deleteFeature.mutate(feature.id)}><DeleteIcon sx={{ fontSize: 16 }} /></IconButton></Tooltip>
          </Box>
        )}
      </Box>
    </Paper>
  );
}
