import { useEffect, useRef, useState } from "react";
import { supabase } from "./supabase";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function App() {
  // ==========================================
  // AUTHENTICATION
  // ==========================================

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // ==========================================
  // WORKSPACES
  // ==========================================

  const [workspaces, setWorkspaces] = useState([]);
  const [workspaceName, setWorkspaceName] = useState("");

  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [fetchingWorkspaces, setFetchingWorkspaces] = useState(false);

  // ==========================================
  // SELECTED WORKSPACE
  // ==========================================

  const [selectedWorkspace, setSelectedWorkspace] = useState(null);
  const [members, setMembers] = useState([]);

  const [activeTab, setActiveTab] = useState("overview");
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);

  // ==========================================
  // NEWSLETTERS
  // ==========================================

  const [newsletters, setNewsletters] = useState([]);
  // Newsletters available for Gmail import
const [allNewsletters, setAllNewsletters] = useState([]);
const [selectedImportNewsletter, setSelectedImportNewsletter] = useState("");
  const [newsletterTitle, setNewsletterTitle] = useState("");

  const [showNewsletterForm, setShowNewsletterForm] = useState(false);
  const [creatingNewsletter, setCreatingNewsletter] = useState(false);
  const [loadingNewsletters, setLoadingNewsletters] = useState(false);

  const [selectedNewsletter, setSelectedNewsletter] = useState(null);
// ==========================================
// NEWSLETTER SECTION MANAGEMENT
// ==========================================

const [sections, setSections] = useState([]);

const [showSectionsPanel, setShowSectionsPanel] =
  useState(false);

const [loadingSections, setLoadingSections] =
  useState(false);

const [newSectionName, setNewSectionName] =
  useState("");

const [creatingSection, setCreatingSection] =
  useState(false);

const [editingSectionId, setEditingSectionId] =
  useState(null);

const [editingSectionName, setEditingSectionName] =
  useState("");

const [updatingSection, setUpdatingSection] =
  useState(false);

const [deletingSectionId, setDeletingSectionId] =
  useState(null);

const [reorderingSections, setReorderingSections] =
  useState(false);

const [sectionMessage, setSectionMessage] =
  useState("");

const canManageSections = ["admin", "editor"].includes(
  selectedWorkspace?.role
);

const sectionBusy =
  loadingSections ||
  creatingSection ||
  updatingSection ||
  deletingSectionId !== null ||
  reorderingSections;
  // ==========================================
  // ARTICLES
  // ==========================================

  const [articles, setArticles] = useState([]);
  const [articleHeading, setArticleHeading] = useState("");
  const [articleContent, setArticleContent] = useState("");
// AI Article Generation
const [generatingArticleId, setGeneratingArticleId] = useState(null);
const [editingArticleId, setEditingArticleId] = useState(null);
const [generatedArticleContent, setGeneratedArticleContent] = useState("");
const [savingGeneratedArticle, setSavingGeneratedArticle] = useState(false);
  const [showArticleForm, setShowArticleForm] = useState(false);
  const [creatingArticle, setCreatingArticle] = useState(false);
  const [loadingArticles, setLoadingArticles] = useState(false);
// ==========================================
// ARTICLE CATEGORIZATION
// ==========================================

const [articleCategoryDrafts, setArticleCategoryDrafts] =
  useState({});

const [savingArticleCategoryId, setSavingArticleCategoryId] =
  useState(null);

const [articleCategoryMessages, setArticleCategoryMessages] =
  useState({});
// ==========================================
// AI ARTICLE CATEGORIZATION
// ==========================================

const [suggestingCategoryId, setSuggestingCategoryId] =
  useState(null);

const [aiCategorySuggestions, setAiCategorySuggestions] =
  useState({});

const [aiCategoryErrors, setAiCategoryErrors] =
  useState({});

const aiCategoryRequestId = useRef(0);
// ==========================================
// BULK ARTICLE CATEGORIZATION
// ==========================================

const [selectedArticleIds, setSelectedArticleIds] =
  useState([]);

const [bulkCategorizing, setBulkCategorizing] =
  useState(false);

const [bulkProgress, setBulkProgress] =
  useState({
    completed: 0,
    total: 0,
    successful: 0,
    failed: 0,
  });

const [bulkCategoryMessage, setBulkCategoryMessage] =
  useState("");
  // ==========================================
// ARTICLE CATEGORIZATION STATISTICS
// ==========================================

const totalArticleCount = articles.length;

const categorizedArticleCount = articles.filter(
  (article) => Boolean(article.section_id)
).length;

const uncategorizedArticleCount =
  totalArticleCount - categorizedArticleCount;

const selectedArticleCount =
  selectedArticleIds.length;

const categorizationPercentage =
  totalArticleCount === 0
    ? 0
    : Math.round(
        (categorizedArticleCount / totalArticleCount) * 100
      );
  // ==========================================
  // INVITATIONS
  // ==========================================

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("editor");

  const [showInviteForm, setShowInviteForm] = useState(false);
  const [invitationLink, setInvitationLink] = useState("");

  const [inviting, setInviting] = useState(false);
  const [acceptingInvitation, setAcceptingInvitation] = useState(false);

  const [inviteToken, setInviteToken] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("invite") || "";
  });

  // ==========================================
  // GMAIL INTEGRATION
  // ==========================================

  const [gmailStatus, setGmailStatus] = useState({
    connected: false,
    email: null,
  });

  const [gmailLoading, setGmailLoading] = useState(false);
  const [gmailConnecting, setGmailConnecting] = useState(false);
  const [gmailMessage, setGmailMessage] = useState("");

  // ==========================================
  // GMAIL INBOX
  // ==========================================

  const [gmailMessages, setGmailMessages] = useState([]);
  const [showGmailInbox, setShowGmailInbox] = useState(false);
  const [loadingGmailMessages, setLoadingGmailMessages] = useState(false);
  const [selectedEmails, setSelectedEmails] = useState([]);
  // ==========================================
// IMPORT SELECTED GMAIL EMAILS
// ==========================================

const [importNewsletterId, setImportNewsletterId] = useState("");
const [importingEmails, setImportingEmails] = useState(false);
const [importMessage, setImportMessage] = useState("");
// ==========================================
// GMAIL SEARCH, FILTERS AND PAGINATION
// ==========================================

const [gmailSearch, setGmailSearch] = useState("");

const [gmailStartDate, setGmailStartDate] = useState("");
const [gmailEndDate, setGmailEndDate] = useState("");

const [gmailPage, setGmailPage] = useState(1);
const [gmailPageSize, setGmailPageSize] = useState(10);

const [gmailNextPageToken, setGmailNextPageToken] = useState(null);
const [gmailPageTokens, setGmailPageTokens] = useState([null]);

const [gmailResultEstimate, setGmailResultEstimate] = useState(0);

const gmailRequestId = useRef(0);
  // ==========================================
  // FULL EMAIL PREVIEW
  // ==========================================

  const [previewEmail, setPreviewEmail] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [previewError, setPreviewError] = useState("");

  const showEmailPreview =
    previewEmail !== null || loadingPreview || Boolean(previewError);

  // ==========================================
  // INITIAL AUTHENTICATION
  // ==========================================

  useEffect(() => {
    let active = true;

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();

      if (!active) return;

      if (error) {
        setMessage(error.message);
      }

      setSession(data.session);
      setLoading(false);
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!active) return;

      setSession(newSession);
      setLoading(false);

      if (event === "SIGNED_IN") {
        setMessage("");
      }

      if (event === "SIGNED_OUT") {
        setSelectedWorkspace(null);
        setMembers([]);
        setWorkspaces([]);
        setGmailMessages([]);
        setSelectedEmails([]);
        setShowGmailInbox(false);
        setPreviewEmail(null);
        setPreviewError("");
        setLoadingPreview(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // ==========================================
  // AUTHENTICATED API REQUESTS
  // ==========================================

  async function authenticatedFetch(path, options = {}) {
    const {
      data: { session: currentSession },
      error,
    } = await supabase.auth.getSession();

    if (error || !currentSession) {
      throw new Error("Session expired. Please log in again.");
    }

    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${currentSession.access_token}`,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));

      throw new Error(
        typeof errorData.detail === "string"
          ? errorData.detail
          : `Request failed (${response.status})`
      );
    }

    if (response.status === 204) {
  return null;
}

return response.json();
  }

  // ==========================================
  // LOGIN / SIGNUP
  // ==========================================

  async function handleAuth(event) {
    event.preventDefault();

    setMessage("");
    setSubmitting(true);

    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.href,
          },
        });

        if (error) throw error;

        if (!data.session) {
          setMessage(
            "Registration successful! Check your email for verification."
          );
        } else {
          setMessage("Account created successfully!");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        setMessage("");
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  // ==========================================
  // LOGOUT
  // ==========================================

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(error.message);
      return;
    }

    setSelectedWorkspace(null);
    setMembers([]);
    setWorkspaces([]);
    setEmail("");
    setPassword("");
    setMessage("");
  }

  // ==========================================
  // LOAD WORKSPACES
  // ==========================================

  async function loadWorkspaces() {
    setFetchingWorkspaces(true);

    try {
      const data = await authenticatedFetch("/api/workspaces");
      setWorkspaces(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setFetchingWorkspaces(false);
    }
  }
// ==========================================
// LOAD ALL EDITABLE NEWSLETTERS
// ==========================================


  // ==========================================
  // CHECK GMAIL CONNECTION
  // ==========================================

  async function checkGmailStatus() {
    setGmailLoading(true);

    try {
      const data = await authenticatedFetch("/api/gmail/status");
      setGmailStatus(data);
    } catch (error) {
      setGmailMessage(error.message);
    } finally {
      setGmailLoading(false);
    }
  }

  // ==========================================
  // LOAD WORKSPACES AND GMAIL STATUS
  // ==========================================

  useEffect(() => {
    if (session?.user?.id) {
      loadWorkspaces();
      checkGmailStatus();
    } else {
      setWorkspaces([]);
      setGmailStatus({
        connected: false,
        email: null,
      });
    }
  }, [session?.user?.id]);

  // ==========================================
  // HANDLE GMAIL OAUTH CALLBACK
  // ==========================================

  useEffect(() => {
    if (!session?.user?.id) return;

    const params = new URLSearchParams(window.location.search);
    const result = params.get("gmail");

    if (!result) return;

    if (result === "connected") {
      setGmailMessage("Gmail connected successfully!");
      checkGmailStatus();
    } else {
      setGmailMessage(
        "Gmail connection was not completed. Please try again."
      );
    }

    params.delete("gmail");

    const remainingQuery = params.toString();

    window.history.replaceState(
      {},
      "",
      window.location.pathname +
        (remainingQuery ? `?${remainingQuery}` : "")
    );
  }, [session?.user?.id]);

  // ==========================================
  // CREATE WORKSPACE
  // ==========================================

  async function createWorkspace(event) {
    event.preventDefault();

    const name = workspaceName.trim();

    if (name.length < 3) {
      setMessage("Workspace name must have at least 3 characters.");
      return;
    }

    setWorkspaceLoading(true);
    setMessage("");

    try {
      await authenticatedFetch("/api/workspaces", {
        method: "POST",
        body: JSON.stringify({ name }),
      });

      setWorkspaceName("");
      await loadWorkspaces();

      setMessage("Workspace created successfully!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setWorkspaceLoading(false);
    }
  }

  // ==========================================
  // OPEN WORKSPACE
  // ==========================================

  async function openWorkspace(workspaceId) {
    setLoadingWorkspace(true);
    setMessage("");
    setMembers([]);
    setNewsletters([]);

    try {
      const [workspaceData, membersData, newslettersData] =
        await Promise.all([
          authenticatedFetch(`/api/workspaces/${workspaceId}`),
          authenticatedFetch(`/api/workspaces/${workspaceId}/members`),
          authenticatedFetch(`/api/workspaces/${workspaceId}/newsletters`),
        ]);

      setSelectedWorkspace(workspaceData);
      setMembers(membersData);
      setNewsletters(newslettersData);

      setSelectedNewsletter(null);
      setActiveTab("overview");

      setShowInviteForm(false);
      setInvitationLink("");
      setShowNewsletterForm(false);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoadingWorkspace(false);
    }
  }

  // ==========================================
  // BACK TO WORKSPACES
  // ==========================================

  function backToWorkspaces() {
    setSelectedWorkspace(null);
    setSelectedNewsletter(null);

    setMembers([]);
    setNewsletters([]);

    setActiveTab("overview");

    setShowInviteForm(false);
    setInvitationLink("");

    setShowNewsletterForm(false);
    setNewsletterTitle("");

    setMessage("");
  }

  // ==========================================
  // MEMBER DISPLAY NAME
  // ==========================================

  function getMemberName(member) {
    if (member.user_id === session?.user?.id) {
      return "You";
    }

    return `Member ${member.user_id.substring(0, 8)}...`;
  }

  // ==========================================
  // LOAD NEWSLETTERS
  // ==========================================

  async function loadNewsletters(workspaceId) {
    setLoadingNewsletters(true);

    try {
      const data = await authenticatedFetch(
        `/api/workspaces/${workspaceId}/newsletters`
      );

      setNewsletters(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoadingNewsletters(false);
    }
  }
// ==========================================
// LOAD ALL NEWSLETTERS FOR GMAIL IMPORT
// ==========================================

async function loadAllNewsletters() {
  try {
    // Fetch user's workspaces
    const workspaceData = await authenticatedFetch(
      "/api/workspaces"
    );

    // Fetch newsletters from every workspace
    const results = await Promise.all(
      workspaceData.map(async (workspace) => {
        const data = await authenticatedFetch(
          `/api/workspaces/${workspace.id}/newsletters`
        );

        return data.map((newsletter) => ({
          ...newsletter,
          workspace_name: workspace.name,
        }));
      })
    );

    // Combine all newsletters
    const combinedNewsletters = results.flat();

    setAllNewsletters(combinedNewsletters);

    console.log(
      "Loaded newsletters for Gmail import:",
      combinedNewsletters
    );

  } catch (error) {
    console.error("Failed to load newsletters:", error);
    setGmailMessage(error.message);
  }
}
  // ==========================================
  // CREATE NEWSLETTER
  // ==========================================

  async function createNewsletter(event) {
    event.preventDefault();

    if (!selectedWorkspace) return;

    const title = newsletterTitle.trim();

    if (title.length < 3) {
      setMessage("Newsletter title must contain at least 3 characters.");
      return;
    }

    setCreatingNewsletter(true);
    setMessage("");

    try {
      await authenticatedFetch(
        `/api/workspaces/${selectedWorkspace.id}/newsletters`,
        {
          method: "POST",
          body: JSON.stringify({ title }),
        }
      );

      setNewsletterTitle("");
      setShowNewsletterForm(false);

      await loadNewsletters(selectedWorkspace.id);

      setMessage("Newsletter created successfully!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setCreatingNewsletter(false);
    }
  }
// ==========================================
// LOAD NEWSLETTER SECTIONS
// ==========================================

async function loadSections(newsletterId) {

  if (!newsletterId) return;

  setLoadingSections(true);
  setSectionMessage("");

  try {

    const data = await authenticatedFetch(
      `/api/newsletters/${newsletterId}/sections`
    );

    if (!Array.isArray(data)) {
      throw new Error(
        "Invalid response received while loading sections."
      );
    }

    const sortedSections = [...data].sort(
      (a, b) => a.position - b.position
    );

    setSections(sortedSections);

  } catch (error) {

    setSectionMessage(error.message);
    setSections([]);

  } finally {

    setLoadingSections(false);

  }
}

// ==========================================
// CREATE NEWSLETTER SECTION
// ==========================================

async function createSection(event) {

  event.preventDefault();

  if (
    !selectedNewsletter ||
    !canManageSections ||
    sectionBusy
  ) return;

  const name = newSectionName.trim();

  if (name.length < 2 || name.length > 200) {
    setSectionMessage(
      "Section name must contain 2 to 200 characters."
    );
    return;
  }

  setCreatingSection(true);
  setSectionMessage("");

  try {

    await authenticatedFetch(
      `/api/newsletters/${selectedNewsletter.id}/sections`,
      {
        method: "POST",
        body: JSON.stringify({ name }),
      }
    );

    setNewSectionName("");

    await loadSections(selectedNewsletter.id);

  } catch (error) {

    setSectionMessage(error.message);

  } finally {

    setCreatingSection(false);

  }
}
// ==========================================
// RENAME NEWSLETTER SECTION
// ==========================================

async function renameSection(sectionId) {

  if (
    !selectedNewsletter ||
    !canManageSections ||
    sectionBusy
  ) return;

  const name = editingSectionName.trim();

  if (name.length < 2 || name.length > 200) {

    setSectionMessage(
      "Section name must contain 2 to 200 characters."
    );

    return;
  }

  setUpdatingSection(true);
  setSectionMessage("");

  try {

    await authenticatedFetch(
      `/api/newsletters/${selectedNewsletter.id}/sections/${sectionId}/rename`,
      {
        method: "PATCH",
        body: JSON.stringify({ name }),
      }
    );

    setEditingSectionId(null);
    setEditingSectionName("");

    await loadSections(selectedNewsletter.id);

  } catch (error) {

    setSectionMessage(error.message);

  } finally {

    setUpdatingSection(false);

  }
}
// ==========================================
// TOGGLE SECTION VISIBILITY
// ==========================================

async function toggleSectionVisibility(section) {

  if (
    !selectedNewsletter ||
    !canManageSections ||
    sectionBusy
  ) return;

  setUpdatingSection(true);
  setSectionMessage("");

  try {

    await authenticatedFetch(
      `/api/newsletters/${selectedNewsletter.id}/sections/${section.id}/visibility`,
      {
        method: "PATCH",
        body: JSON.stringify({
          is_visible: !section.is_visible,
        }),
      }
    );

    await loadSections(selectedNewsletter.id);

  } catch (error) {

    setSectionMessage(error.message);

  } finally {

    setUpdatingSection(false);

  }
}
// ==========================================
// DELETE NEWSLETTER SECTION
// ==========================================

async function deleteSection(section) {

  if (
    !selectedNewsletter ||
    !canManageSections ||
    sectionBusy
  ) return;

  const confirmed = window.confirm(
    `Are you sure you want to delete "${section.name}"?`
  );

  if (!confirmed) return;

  setDeletingSectionId(section.id);
  setSectionMessage("");

  try {

    await authenticatedFetch(
      `/api/newsletters/${selectedNewsletter.id}/sections/${section.id}`,
      {
        method: "DELETE",
      }
    );

    setEditingSectionId(null);
    setEditingSectionName("");

    await loadSections(selectedNewsletter.id);

  } catch (error) {

    setSectionMessage(error.message);

  } finally {

    setDeletingSectionId(null);

  }
}
// ==========================================
// REORDER NEWSLETTER SECTIONS
// ==========================================

async function moveSection(index, direction) {

  if (
    !selectedNewsletter ||
    !canManageSections ||
    sectionBusy
  ) return;

  const targetIndex = index + direction;

  if (
    targetIndex < 0 ||
    targetIndex >= sections.length
  ) return;

  const reorderedSections = [...sections];

  // Swap the two sections

  [
    reorderedSections[index],
    reorderedSections[targetIndex]
  ] = [
    reorderedSections[targetIndex],
    reorderedSections[index]
  ];

  const sectionIds = reorderedSections.map(
    (section) => section.id
  );

  setReorderingSections(true);
  setSectionMessage("");

  try {

    await authenticatedFetch(
      `/api/newsletters/${selectedNewsletter.id}/sections/reorder`,
      {
        method: "PUT",
        body: JSON.stringify({
          section_ids: sectionIds,
        }),
      }
    );

    await loadSections(selectedNewsletter.id);

  } catch (error) {

    setSectionMessage(error.message);

  } finally {

    setReorderingSections(false);

  }
}
// ==========================================
// LOAD ARTICLES
// ==========================================

async function loadArticles(newsletterId) {

  setLoadingArticles(true);

  try {

    const data = await authenticatedFetch(
      `/api/newsletters/${newsletterId}/articles`
    );

    setArticles(data);

    // Initialize category selections

    const categoryDrafts = {};

    data.forEach((article) => {

      categoryDrafts[article.id] =
        article.section_id || "";

    });

    setArticleCategoryDrafts(categoryDrafts);

  } catch (error) {

    setMessage(error.message);

  } finally {

    setLoadingArticles(false);

  }
}
// ==========================================
// SAVE ARTICLE CATEGORY
// ==========================================

async function saveArticleCategory(articleId) {

  if (
    !selectedNewsletter ||
    !canManageSections ||
    savingArticleCategoryId !== null
  ) return;

  const selectedSectionId =
    articleCategoryDrafts[articleId] || null;

  setSavingArticleCategoryId(articleId);

  setArticleCategoryMessages((previous) => ({
    ...previous,
    [articleId]: "",
  }));

  try {

    const data = await authenticatedFetch(
      `/api/articles/${articleId}/section`,
      {
        method: "PATCH",
        body: JSON.stringify({
          section_id: selectedSectionId,
        }),
      }
    );

    // Update the saved article in React state

    setArticles((previousArticles) =>
      previousArticles.map((article) =>
        article.id === articleId
          ? {
              ...article,
              section_id: data.section_id,
            }
          : article
      )
    );

    setArticleCategoryDrafts((previous) => ({
      ...previous,
      [articleId]: data.section_id || "",
    }));

    setArticleCategoryMessages((previous) => ({
      ...previous,
      [articleId]:
        "Category updated successfully!",
    }));

  } catch (error) {

    setArticleCategoryMessages((previous) => ({
      ...previous,
      [articleId]: error.message,
    }));

  } finally {

    setSavingArticleCategoryId(null);

  }
}
// ==========================================
// SUGGEST ARTICLE CATEGORY USING AI
// ==========================================

async function suggestArticleCategory(articleId) {

  if (
    !selectedNewsletter ||
    !canManageSections ||
    suggestingCategoryId !== null ||
    savingArticleCategoryId !== null ||
    sectionBusy
  ) return;

  const requestId = ++aiCategoryRequestId.current;

  setSuggestingCategoryId(articleId);

  // Clear previous errors

  setAiCategoryErrors((previous) => ({
    ...previous,
    [articleId]: "",
  }));

  // Remove previous suggestion

  setAiCategorySuggestions((previous) => {

    const updated = { ...previous };

    delete updated[articleId];

    return updated;

  });

  try {

    // Request AI recommendation from FastAPI

    const data = await authenticatedFetch(
      `/api/articles/${articleId}/suggest-category`,
      {
        method: "POST",
      }
    );

    // Ignore outdated requests

    if (requestId !== aiCategoryRequestId.current) {
      return;
    }

    // Validate backend response

    if (
      !data ||
      data.article_id !== articleId ||
      typeof data.reason !== "string" ||
      !(
        data.section_id === null ||
        typeof data.section_id === "string"
      )
    ) {
      throw new Error(
        "Invalid AI categorization response."
      );
    }

    // Store AI recommendation

    setAiCategorySuggestions((previous) => ({
      ...previous,
      [articleId]: data,
    }));

  } catch (error) {

    if (requestId !== aiCategoryRequestId.current) {
      return;
    }

    setAiCategoryErrors((previous) => ({
      ...previous,
      [articleId]: error.message,
    }));

  } finally {

    if (requestId === aiCategoryRequestId.current) {

      setSuggestingCategoryId(null);

    }

  }
}
// ==========================================
// ACCEPT AI CATEGORY SUGGESTION
// ==========================================

function acceptCategorySuggestion(articleId) {

  if (
    !selectedNewsletter ||
    !canManageSections ||
    sectionBusy ||
    savingArticleCategoryId !== null ||
    suggestingCategoryId !== null
  ) return;

  const suggestion =
    aiCategorySuggestions[articleId];

  if (!suggestion || !suggestion.section_id) {
    return;
  }

  // Verify that the suggested section still exists
  // and is currently visible.

  const validSection = sections.find(
    (section) =>
      section.id === suggestion.section_id &&
      section.is_visible
  );

  if (!validSection) {

    setAiCategoryErrors((previous) => ({
      ...previous,
      [articleId]:
        "The suggested category is no longer available. Generate a new suggestion.",
    }));

    return;

  }

  // Update the category dropdown

  setArticleCategoryDrafts((previous) => ({
    ...previous,
    [articleId]: suggestion.section_id,
  }));

  // Check whether the category is already saved

  const article = articles.find(
    (item) => item.id === articleId
  );

  setArticleCategoryMessages((previous) => ({
    ...previous,
    [articleId]:
      article?.section_id === suggestion.section_id
        ? "This category is already assigned."
        : "AI suggestion accepted. Click Save Category to confirm.",
  }));

  // Remove the suggestion panel

  dismissCategorySuggestion(articleId);

}
// ==========================================
// DISMISS AI CATEGORY SUGGESTION
// ==========================================

function dismissCategorySuggestion(articleId) {

  setAiCategorySuggestions((previous) => {

    const updated = { ...previous };

    delete updated[articleId];

    return updated;

  });

  setAiCategoryErrors((previous) => {

    const updated = { ...previous };

    delete updated[articleId];

    return updated;

  });

}
// ==========================================
// SELECT OR DESELECT INDIVIDUAL ARTICLE
// ==========================================

function toggleArticleSelection(articleId) {

  if (!canManageSections || bulkCategorizing) return;

  setSelectedArticleIds((previous) =>

    previous.includes(articleId)

      ? previous.filter(
          (id) => id !== articleId
        )

      : [...previous, articleId]

  );

  setBulkCategoryMessage("");

}


// ==========================================
// SELECT ALL ARTICLES
// ==========================================

function selectAllArticles() {

  if (!canManageSections || bulkCategorizing) return;

  setSelectedArticleIds(
    articles.map((article) => article.id)
  );

  setBulkCategoryMessage("");

}


// ==========================================
// SELECT UNCATEGORIZED ARTICLES
// ==========================================

function selectUncategorizedArticles() {

  if (!canManageSections || bulkCategorizing) return;

  const uncategorizedIds = articles

    .filter(
      (article) => !article.section_id
    )

    .map(
      (article) => article.id
    );

  setSelectedArticleIds(uncategorizedIds);

  setBulkCategoryMessage("");

}


// ==========================================
// CLEAR ARTICLE SELECTION
// ==========================================

function clearArticleSelection() {

  if (bulkCategorizing) return;

  setSelectedArticleIds([]);

  setBulkCategoryMessage("");

}
// Generate newsletter article using Gemini AI
async function generateArticleWithAI(article) {
  if (!selectedNewsletter) return;

  setGeneratingArticleId(article.id);
  setEditingArticleId(null);
  setGeneratedArticleContent("");
  setMessage("");

  try {
    const data = await authenticatedFetch(
      `/api/newsletters/${selectedNewsletter.id}/generate-article`,
      {
        method: "POST",
        body: JSON.stringify({
          heading: article.heading,
          content: article.content,
        }),
      }
    );

    setGeneratedArticleContent(data.generated_content);
    setEditingArticleId(article.id);
  } catch (error) {
    setMessage(error.message);
  } finally {
    setGeneratingArticleId(null);
  }
}

// Save approved AI-generated article
async function saveGeneratedArticle(article) {
  if (!selectedNewsletter) return;

  const content = generatedArticleContent.trim();

  if (content.length < 10) {
    setMessage("Article content must contain at least 10 characters.");
    return;
  }

  setSavingGeneratedArticle(true);
  setMessage("");

  try {
    await authenticatedFetch(`/api/articles/${article.id}`, {
      method: "PUT",
      body: JSON.stringify({
        heading: article.heading,
        content: content,
      }),
    });

    await loadArticles(selectedNewsletter.id);
    // Remove recommendations based on old article content

    dismissCategorySuggestion(article.id);
    setEditingArticleId(null);
    setGeneratedArticleContent("");

    setMessage("AI-generated article saved successfully!");
  } catch (error) {
    setMessage(error.message);
  } finally {
    setSavingGeneratedArticle(false);
  }
}

  // ==========================================
  // OPEN NEWSLETTER
  // ==========================================

async function openNewsletter(newsletter) {

  setSelectedNewsletter(newsletter);

  // Reset article state
  setArticles([]);
  setArticleCategoryDrafts({});
  setArticleCategoryMessages({});
  // Reset AI categorization state

aiCategoryRequestId.current += 1;

setSuggestingCategoryId(null);
setAiCategorySuggestions({});
setAiCategoryErrors({});
// Reset bulk categorization state

setSelectedArticleIds([]);

setBulkCategorizing(false);

setBulkProgress({
  completed: 0,
  total: 0,
  successful: 0,
  failed: 0,
});

setBulkCategoryMessage("");
  setShowArticleForm(false);
  setEditingArticleId(null);
  setGeneratedArticleContent("");

  // Reset section state
  setSections([]);
  setShowSectionsPanel(false);
  setNewSectionName("");
  setEditingSectionId(null);
  setEditingSectionName("");
  setSectionMessage("");

  setMessage("");

  // Load articles and sections simultaneously
  await Promise.all([
    loadArticles(newsletter.id),
    loadSections(newsletter.id),
  ]);
}

  // ==========================================
  // CREATE ARTICLE
  // ==========================================

  async function createArticle(event) {
    event.preventDefault();

    if (!selectedNewsletter) return;

    const heading = articleHeading.trim();
    const content = articleContent.trim();

    if (heading.length < 3 || content.length < 10) {
      setMessage(
        "Article heading must have at least 3 characters and content at least 10."
      );
      return;
    }

    setCreatingArticle(true);
    setMessage("");

    try {
      await authenticatedFetch(
        `/api/newsletters/${selectedNewsletter.id}/articles`,
        {
          method: "POST",
          body: JSON.stringify({
            heading,
            content,
          }),
        }
      );

      setArticleHeading("");
      setArticleContent("");
      setShowArticleForm(false);

      await loadArticles(selectedNewsletter.id);

      setMessage("Article created successfully!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setCreatingArticle(false);
    }
  }

  // ==========================================
  // GENERATE INVITATION
  // ==========================================

  async function createInvitation(event) {
    event.preventDefault();

    if (!selectedWorkspace || selectedWorkspace.role !== "admin") {
      setMessage("Only workspace administrators can invite members.");
      return;
    }

    setInviting(true);
    setMessage("");
    setInvitationLink("");

    try {
      const data = await authenticatedFetch(
        `/api/workspaces/${selectedWorkspace.id}/invitations`,
        {
          method: "POST",
          body: JSON.stringify({
            email: inviteEmail.trim().toLowerCase(),
            role: inviteRole,
          }),
        }
      );

      setInvitationLink(data.invitation_link);
      setInviteEmail("");

      setMessage(
        "Invitation created successfully! Copy the link and share it."
      );
    } catch (error) {
      setMessage(error.message);
    } finally {
      setInviting(false);
    }
  }

  // ==========================================
  // COPY INVITATION LINK
  // ==========================================

  async function copyInvitationLink() {
    try {
      await navigator.clipboard.writeText(invitationLink);
      setMessage("Invitation link copied to clipboard!");
    } catch {
      setMessage(
        "Unable to copy automatically. Select the link and copy it manually."
      );
    }
  }

  // ==========================================
  // ACCEPT INVITATION
  // ==========================================

  async function acceptInvitation() {
    if (!inviteToken || acceptingInvitation) return;

    setAcceptingInvitation(true);
    setMessage("");

    try {
      const data = await authenticatedFetch(
        `/api/invitations/accept?token=${encodeURIComponent(inviteToken)}`,
        {
          method: "POST",
        }
      );

      const url = new URL(window.location.href);
      url.searchParams.delete("invite");

      window.history.replaceState({}, "", url.toString());

      setInviteToken("");

      await loadWorkspaces();
      await openWorkspace(data.workspace_id);

      setMessage(data.message);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setAcceptingInvitation(false);
    }
  }

  // ==========================================
  // CONNECT GMAIL
  // ==========================================

  async function connectGmail() {
    setGmailConnecting(true);
    setGmailMessage("");

    try {
      const data = await authenticatedFetch("/api/gmail/connect");

      if (!data.authorization_url) {
        throw new Error("Google authorization URL was not returned.");
      }

      window.location.assign(data.authorization_url);
    } catch (error) {
      setGmailMessage(error.message);
      setGmailConnecting(false);
    }
  }

// ==========================================
// FETCH GMAIL MESSAGES
// ==========================================

async function loadGmailMessages(
  pageToken = null,
  pageNumber = 1,
  filters = {}
) {
  const requestId = ++gmailRequestId.current;

  setLoadingGmailMessages(true);
  setGmailMessage("");

  try {
    const search = filters.search ?? gmailSearch;
    const startDate = filters.startDate ?? gmailStartDate;
    const endDate = filters.endDate ?? gmailEndDate;
    const pageSize = filters.pageSize ?? gmailPageSize;

    if (startDate && endDate && startDate > endDate) {
      throw new Error("From Date cannot be after To Date.");
    }

    const params = new URLSearchParams();

    params.set("page_size", String(pageSize));

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (startDate) {
      params.set("from_date", startDate);
    }

    if (endDate) {
      params.set("to_date", endDate);
    }

    if (pageToken) {
      params.set("page_token", pageToken);
    }

    const data = await authenticatedFetch(
      `/api/gmail/messages?${params.toString()}`
    );

    // Debug response
    console.log("Gmail API response:", data);

    // Ignore outdated requests
    if (requestId !== gmailRequestId.current) return;

    // Validate response before accessing properties
    if (
      !data ||
      typeof data !== "object" ||
      !Array.isArray(data.messages)
    ) {
      throw new Error(
        "Unable to load Gmail messages. The API returned an invalid response."
      );
    }

    setGmailMessages(data.messages);
    setGmailNextPageToken(data.next_page_token ?? null);
    setGmailResultEstimate(data.result_size_estimate ?? 0);

    setGmailPage(pageNumber);
    setShowGmailInbox(true);

  } catch (error) {
    if (requestId !== gmailRequestId.current) return;

    console.error("Gmail loading error:", error);

    setGmailMessage(error.message);
    setGmailMessages([]);
    setGmailNextPageToken(null);

  } finally {
    if (requestId === gmailRequestId.current) {
      setLoadingGmailMessages(false);
    }
  }
}

  // ==========================================
  // VIEW FULL GMAIL MESSAGE
  // ==========================================

  async function viewFullEmail(messageId) {
    console.log("View Full Email clicked:", messageId);

    // Open the popup immediately.
    setPreviewEmail(null);
    setPreviewError("");
    setLoadingPreview(true);

    try {
      const data = await authenticatedFetch(
        `/api/gmail/messages/${encodeURIComponent(messageId)}`
      );

      console.log("Full email received:", data);

      setPreviewEmail(data);
    } catch (error) {
      console.error("Email preview error:", error);
      setPreviewError(error.message);
    } finally {
      setLoadingPreview(false);
    }
  }

  // ==========================================
  // CLOSE EMAIL PREVIEW
  // ==========================================

  function closeEmailPreview() {
    setPreviewEmail(null);
    setPreviewError("");
    setLoadingPreview(false);
  }

  // ==========================================
  // SELECT / DESELECT EMAILS
  // ==========================================

  function toggleEmailSelection(emailId) {
    setSelectedEmails((previous) =>
      previous.includes(emailId)
        ? previous.filter((id) => id !== emailId)
        : [...previous, emailId]
    );
  }
// ==========================================
// IMPORT SELECTED EMAILS INTO NEWSLETTER
// ==========================================

async function importSelectedEmails() {
  if (selectedEmails.length === 0) {
    setImportMessage("Please select at least one email.");
    return;
  }

  if (!importNewsletterId) {
    setImportMessage("Please select a newsletter.");
    return;
  }

  setImportingEmails(true);
  setImportMessage("");

  let successCount = 0;
  let failedCount = 0;

  try {
    for (const emailId of selectedEmails) {
      try {
        // Step 1: Fetch full email content
        const email = await authenticatedFetch(
          `/api/gmail/messages/${encodeURIComponent(emailId)}`
        );

        // Step 2: Prepare article heading
        const heading = (
          email.subject || "Untitled Email"
        ).trim().slice(0, 200);

        // Step 3: Prepare article content
        const content = (
          email.body || email.snippet || ""
        ).trim();

        if (heading.length < 3 || content.length < 10) {
          failedCount++;
          continue;
        }

        // Step 4: Save article in selected newsletter
        await authenticatedFetch(
          `/api/newsletters/${importNewsletterId}/articles`,
          {
            method: "POST",
            body: JSON.stringify({
              heading,
              content,
            }),
          }
        );

        successCount++;

      } catch (error) {
        console.error(
          `Failed to import email ${emailId}:`,
          error
        );

        failedCount++;
      }
    }

    // Step 5: Display result
    setImportMessage(
      `${successCount} email(s) imported successfully.` +
      (failedCount > 0
        ? ` ${failedCount} email(s) could not be imported.`
        : "")
    );

    if (successCount > 0) {
      setSelectedEmails([]);
    }

  } catch (error) {
    setImportMessage(error.message);
  } finally {
    setImportingEmails(false);
  }
}
/// ==========================================
// GMAIL SERVER-SIDE PAGINATION
// ==========================================

function nextGmailPage() {
  if (!gmailNextPageToken || loadingGmailMessages) return;

  const nextPage = gmailPage + 1;
  const nextToken = gmailNextPageToken;

  setGmailPageTokens((previous) => {
    const updated = previous.slice(0, gmailPage);
    updated.push(nextToken);
    return updated;
  });

  loadGmailMessages(nextToken, nextPage);
}

function previousGmailPage() {
  if (gmailPage <= 1 || loadingGmailMessages) return;

  const previousPage = gmailPage - 1;
  const previousToken = gmailPageTokens[previousPage - 1] || null;

  loadGmailMessages(previousToken, previousPage);
}

// ==========================================
// RESET PAGINATION
// ==========================================

function resetGmailPagination() {
  setGmailPage(1);
  setGmailPageTokens([null]);
  setGmailNextPageToken(null);
}

// ==========================================
// CLEAR FILTERS
// ==========================================

function clearGmailFilters() {
  setGmailSearch("");
  setGmailStartDate("");
  setGmailEndDate("");

  resetGmailPagination();

  loadGmailMessages(null, 1, {
    search: "",
    startDate: "",
    endDate: "",
    pageSize: gmailPageSize,
  });
}

// ==========================================
// SEARCH GMAIL
// ==========================================

function searchGmailMessages() {
  resetGmailPagination();
  loadGmailMessages(null, 1);
}

// ==========================================
// AUTOMATIC SEARCH WITH DEBOUNCE
// ==========================================

useEffect(() => {
  if (!session?.user?.id) return;
  if (!gmailStatus.connected || !showGmailInbox) return;

  const timer = setTimeout(() => {
    resetGmailPagination();
    loadGmailMessages(null, 1);
  }, 500);

  return () => {
    clearTimeout(timer);
    gmailRequestId.current += 1;
  };
}, [
  gmailSearch,
  gmailStartDate,
  gmailEndDate,
  gmailPageSize,
]);


  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (loading) {
    return (
      <div className="container">
        <h1>NewsCraft AI</h1>
        <p>Loading application...</p>
      </div>
    );
  }

  // ==========================================
  // LOGIN / SIGNUP PAGE
  // ==========================================

  if (!session) {
    return (
      <div className="container auth-container">
        <h1>NewsCraft AI</h1>

        <p className="subtitle">
          AI-Powered Newsletter Automation System
        </p>

        <div className="status-card">
          <h2>{isSignup ? "Create Account" : "Login"}</h2>

          {inviteToken && (
            <p className="message">
              You've been invited to join a NewsCraft AI workspace.
              Please log in or create an account to continue.
            </p>
          )}

          <form onSubmit={handleAuth}>
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={6}
              required
            />

            <button type="submit" disabled={submitting}>
              {submitting
                ? "Please wait..."
                : isSignup
                ? "Create Account"
                : "Login"}
            </button>
          </form>

          {message && <p className="message">{message}</p>}

          <p>
            {isSignup
              ? "Already have an account?"
              : "Don't have an account?"}
          </p>

          <button
            className="secondary-btn"
            onClick={() => {
              setIsSignup(!isSignup);
              setMessage("");
            }}
          >
            {isSignup ? "Go to Login" : "Create Account"}
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // INVITATION ACCEPTANCE SCREEN
  // ==========================================

  if (inviteToken) {
    return (
      <div className="container auth-container">
        <h1>NewsCraft AI</h1>

        <p className="subtitle">Workspace Invitation</p>

        <div className="status-card">
          <h2>You've Been Invited!</h2>

          <p>You're logged in as:</p>
          <p>
            <strong>{session.user.email}</strong>
          </p>

          <p>
            Click below to accept the invitation and join the workspace.
          </p>

          <button
            onClick={acceptInvitation}
            disabled={acceptingInvitation}
          >
            {acceptingInvitation
              ? "Joining Workspace..."
              : "Accept Invitation"}
          </button>

          <button
            className="secondary-btn"
            onClick={handleLogout}
          >
            Switch Account
          </button>

          {message && <p className="message">{message}</p>}
        </div>
      </div>
    );
  }

  // ==========================================
  // WORKSPACE DASHBOARD
  // ==========================================

  if (selectedWorkspace) {
    return (
      <div className="container dashboard-container">
        <header className="app-header">
          <div>
            <h1>NewsCraft AI</h1>
            <p className="subtitle">
              AI-Powered Newsletter Automation System
            </p>
          </div>

          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </header>

        <button className="back-btn" onClick={backToWorkspaces}>
          ← Back to Workspaces
        </button>

        <div className="workspace-header">
          <h2>{selectedWorkspace.name}</h2>

          <span className="role-badge">
            {selectedWorkspace.role}
          </span>
        </div>

        {/* NAVIGATION TABS */}

        <div className="tabs">
          <button
            className={activeTab === "overview" ? "active-tab" : ""}
            onClick={() => setActiveTab("overview")}
          >
            Overview
          </button>

          <button
            className={activeTab === "members" ? "active-tab" : ""}
            onClick={() => setActiveTab("members")}
          >
            Members
          </button>

          <button
            className={activeTab === "newsletters" ? "active-tab" : ""}
            onClick={() => setActiveTab("newsletters")}
          >
            Newsletters
          </button>
        </div>

        {/* OVERVIEW */}

        {activeTab === "overview" && (
          <div className="dashboard-grid">
            <div className="dashboard-card">
              <h3>Team Members</h3>
              <p className="stat-number">{members.length}</p>
              <p>Members in this workspace</p>
            </div>

            <div className="dashboard-card">
              <h3>Newsletters</h3>
              <p className="stat-number">{newsletters.length}</p>
              <p>Total newsletters in this workspace</p>
            </div>

            <div className="dashboard-card">
              <h3>Your Role</h3>
              <p className="stat-number role-text">
                {selectedWorkspace.role}
              </p>
              <p>Workspace permissions</p>
            </div>
          </div>
        )}

        {/* MEMBERS */}

        {activeTab === "members" && (
          <div className="dashboard-card">
            <div className="section-header">
              <h3>Workspace Members</h3>

              {selectedWorkspace.role === "admin" && (
                <button
                  onClick={() => {
                    setShowInviteForm(!showInviteForm);
                    setInvitationLink("");
                    setMessage("");
                  }}
                >
                  {showInviteForm ? "Cancel" : "+ Invite Member"}
                </button>
              )}
            </div>

            {/* INVITATION FORM */}

            {showInviteForm && selectedWorkspace.role === "admin" && (
              <div className="invite-panel">
                <h3>Invite a Team Member</h3>

                <p>
                  Invite faculty members or student editors to collaborate
                  on your department newsletter.
                </p>

                <form onSubmit={createInvitation}>
                  <input
                    type="email"
                    placeholder="Enter email address"
                    value={inviteEmail}
                    onChange={(event) =>
                      setInviteEmail(event.target.value)
                    }
                    required
                  />

                  <select
                    value={inviteRole}
                    onChange={(event) =>
                      setInviteRole(event.target.value)
                    }
                  >
                    <option value="editor">Editor</option>
                    <option value="faculty">Faculty</option>
                  </select>

                  <button type="submit" disabled={inviting}>
                    {inviting
                      ? "Generating..."
                      : "Generate Invitation"}
                  </button>
                </form>

                {invitationLink && (
                  <div className="invitation-result">
                    <h4>Invitation Link Generated</h4>

                    <p>
                      Share this link with the invited person.
                      It expires after seven days.
                    </p>

                    <input
                      type="text"
                      value={invitationLink}
                      readOnly
                    />

                    <button onClick={copyInvitationLink}>
                      Copy Invitation Link
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* MEMBERS LIST */}

            {members.length === 0 ? (
              <p>No members found.</p>
            ) : (
              <div className="members-list">
                {members.map((member) => (
                  <div
                    key={member.user_id}
                    className="member-item"
                  >
                    <div>
                      <strong>{getMemberName(member)}</strong>

                      <p>
                        Joined:{" "}
                        {member.joined_at
                          ? new Date(
                              member.joined_at
                            ).toLocaleDateString()
                          : "Unknown"}
                      </p>
                    </div>

                    <span className="role-badge">
                      {member.role}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {message && <p className="message">{message}</p>}
          </div>
        )}

        {/* NEWSLETTERS */}

        {activeTab === "newsletters" && (
          <div className="dashboard-card">
            {selectedNewsletter ? (
              <div className="newsletter-details">
                <button
                  className="back-btn"
                  onClick={() => setSelectedNewsletter(null)}
                >
                  ← Back to Newsletters
                </button>

                <h2>{selectedNewsletter.title}</h2>

                <div className="newsletter-info">
                  <p>
                    <strong>Status:</strong>{" "}
                    <span className="newsletter-status">
                      {selectedNewsletter.status}
                    </span>
                  </p>

                  <p>
                    <strong>Created:</strong>{" "}
                    {selectedNewsletter.created_at
                      ? new Date(
                          selectedNewsletter.created_at
                        ).toLocaleDateString()
                      : "Unknown"}
                  </p>
                </div>
                {/* ==========================================
    NEWSLETTER SECTION MANAGEMENT
========================================== */}

<div className="newsletter-sections">

  <div className="section-header">

    <div>

      <h3>Newsletter Sections</h3>

      <p className="sections-description">
        Organize your newsletter into categories.
      </p>

    </div>

    <button
      type="button"
      onClick={() => {
        setShowSectionsPanel(!showSectionsPanel);
      }}
    >
      {showSectionsPanel
        ? "Close Sections"
        : canManageSections
        ? "Manage Sections"
        : "View Sections"}
    </button>

  </div>

  {showSectionsPanel && (

    <div className="sections-panel">

      {/* SECTION SUMMARY */}

      <div className="sections-summary">

        <span>
          Total: <strong>{sections.length}</strong>
        </span>

        <span>
          Visible:{" "}
          <strong>
            {
              sections.filter(
                (section) => section.is_visible
              ).length
            }
          </strong>
        </span>

        <span>
          Hidden:{" "}
          <strong>
            {
              sections.filter(
                (section) => !section.is_visible
              ).length
            }
          </strong>
        </span>

      </div>

      {/* ADD NEW SECTION */}

      {canManageSections && (

        <form
          className="add-section-form"
          onSubmit={createSection}
        >

          <input
            type="text"
            placeholder="Enter new section name..."
            aria-label="New section name"
            value={newSectionName}
            onChange={(event) =>
              setNewSectionName(event.target.value)
            }
            minLength={2}
            maxLength={200}
            disabled={sectionBusy}
            required
          />

          <button
            type="submit"
            disabled={
              sectionBusy ||
              newSectionName.trim().length < 2
            }
          >
            {creatingSection
              ? "Adding..."
              : "+ Add Section"}
          </button>

        </form>

      )}

      {/* LOADING STATE */}

      {loadingSections ? (

        <p>Loading sections...</p>

      ) : sections.length === 0 ? (

        <div className="newsletter-empty">

          <h3>No Sections Found</h3>

          <p>
            {canManageSections
              ? "Create a section to organize your newsletter."
              : "No newsletter sections are available."}
          </p>

        </div>

      ) : (

        <div className="sections-list">

          {sections.map((section, index) => (

            <div
              key={section.id}
              className="newsletter-section-item"
            >

              {/* SECTION NAME AND POSITION */}

              <div className="section-details">

                <span className="section-position">
                  {index + 1}
                </span>

                {editingSectionId === section.id ? (

                  <input
                    className="section-rename-input"
                    type="text"
                    aria-label="Rename section"
                    value={editingSectionName}
                    onChange={(event) =>
                      setEditingSectionName(
                        event.target.value
                      )
                    }
                    maxLength={200}
                    disabled={sectionBusy}
                    autoFocus
                  />

                ) : (

                  <strong>{section.name}</strong>

                )}

              </div>

              {/* SECTION VISIBILITY */}

              <span
                className={
                  section.is_visible
                    ? "section-visibility visible"
                    : "section-visibility hidden"
                }
              >
                {section.is_visible
                  ? "Visible"
                  : "Hidden"}
              </span>

              {/* ADMIN AND EDITOR ACTIONS */}

              {canManageSections && (

                <div className="section-actions">

                  {editingSectionId === section.id ? (

                    <>

                      <button
                        type="button"
                        className="section-save-btn"
                        onClick={() =>
                          renameSection(section.id)
                        }
                        disabled={
                          sectionBusy ||
                          editingSectionName.trim().length < 2
                        }
                      >
                        Save
                      </button>

                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => {
                          setEditingSectionId(null);
                          setEditingSectionName("");
                        }}
                        disabled={sectionBusy}
                      >
                        Cancel
                      </button>

                    </>

                  ) : (

                    <>

                      {/* MOVE UP */}

                      <button
                        type="button"
                        className="section-move-btn"
                        title="Move section up"
                        aria-label={`Move ${section.name} up`}
                        disabled={
                          index === 0 ||
                          sectionBusy
                        }
                        onClick={() =>
                          moveSection(index, -1)
                        }
                      >
                        ↑
                      </button>

                      {/* MOVE DOWN */}

                      <button
                        type="button"
                        className="section-move-btn"
                        title="Move section down"
                        aria-label={`Move ${section.name} down`}
                        disabled={
                          index === sections.length - 1 ||
                          sectionBusy
                        }
                        onClick={() =>
                          moveSection(index, 1)
                        }
                      >
                        ↓
                      </button>

                      {/* RENAME */}

                      <button
                        type="button"
                        className="secondary-btn"
                        disabled={sectionBusy}
                        onClick={() => {
                          setEditingSectionId(section.id);
                          setEditingSectionName(section.name);
                          setSectionMessage("");
                        }}
                      >
                        Rename
                      </button>

                      {/* HIDE / SHOW */}

                      <button
                        type="button"
                        className="section-toggle-btn"
                        disabled={sectionBusy}
                        onClick={() =>
                          toggleSectionVisibility(section)
                        }
                      >
                        {section.is_visible
                          ? "Hide"
                          : "Show"}
                      </button>

                      {/* DELETE */}

                      <button
                        type="button"
                        className="section-delete-btn"
                        disabled={sectionBusy}
                        onClick={() =>
                          deleteSection(section)
                        }
                      >
                        {deletingSectionId === section.id
                          ? "Deleting..."
                          : "Delete"}
                      </button>

                    </>

                  )}

                </div>

              )}

            </div>

          ))}

        </div>

      )}

      {/* SECTION MESSAGE */}

      {sectionMessage && (

        <p className="message" role="status">
          {sectionMessage}
        </p>

      )}

    </div>

  )}

</div>
                {/* ARTICLES */}

                <div className="articles-section">
                  <div className="section-header">
                    <h3>Newsletter Articles</h3>

                    {["admin", "editor"].includes(
                      selectedWorkspace.role
                    ) && (
                      <button
                        onClick={() => {
                          setShowArticleForm(!showArticleForm);
                          setMessage("");
                        }}
                      >
                        {showArticleForm ? "Cancel" : "+ Add Article"}
                      </button>
                    )}
                  </div>
                  {/* ==========================================
    ARTICLE CATEGORIZATION STATISTICS
========================================== */}

{!loadingArticles && articles.length > 0 && (

  <div className="article-statistics">

    <div className="article-stat-card">

      <span>Total Articles</span>

      <strong>
        {totalArticleCount}
      </strong>

    </div>

    <div className="article-stat-card categorized">

      <span>Categorized</span>

      <strong>
        {categorizedArticleCount}
      </strong>

    </div>

    <div className="article-stat-card uncategorized">

      <span>Uncategorized</span>

      <strong>
        {uncategorizedArticleCount}
      </strong>

    </div>

    <div className="article-stat-card completion">

      <span>Completion</span>

      <strong>
        {categorizationPercentage}%
      </strong>

    </div>

  </div>

)}


{/* ==========================================
    BULK ARTICLE SELECTION TOOLBAR
========================================== */}

{canManageSections &&
  !loadingArticles &&
  articles.length > 0 && (

  <div className="bulk-category-toolbar">

    <div className="bulk-toolbar-header">

      <div>

        <h4>Bulk Article Categorization</h4>

        <p>
          Select multiple articles to organize them
          together.
        </p>

      </div>

      <span className="bulk-selection-count">

        {selectedArticleCount} of{" "}
        {totalArticleCount} selected

      </span>

    </div>

    <div className="bulk-selection-actions">

      <button
        type="button"
        className="secondary-btn"
        onClick={selectAllArticles}
        disabled={
          bulkCategorizing ||
          selectedArticleCount === totalArticleCount
        }
      >

        Select All

      </button>

      <button
        type="button"
        className="secondary-btn"
        onClick={selectUncategorizedArticles}
        disabled={
          bulkCategorizing ||
          uncategorizedArticleCount === 0
        }
      >

        Select Uncategorized

      </button>

      <button
        type="button"
        className="secondary-btn"
        onClick={clearArticleSelection}
        disabled={
          bulkCategorizing ||
          selectedArticleCount === 0
        }
      >

        Clear Selection

      </button>

    </div>

    {selectedArticleCount > 0 && (

      <div className="bulk-selected-info">

        <strong>
          {selectedArticleCount}
        </strong>

        {" "}article(s) ready for bulk categorization.

      </div>

    )}

    {bulkCategoryMessage && (

      <p className="message" role="status">

        {bulkCategoryMessage}

      </p>

    )}

  </div>

)}

                  {/* ADD ARTICLE FORM */}

                  {showArticleForm && (
                    <div className="article-form">
                      <h3>Add New Article</h3>

                      <form onSubmit={createArticle}>
                        <label>Article Heading</label>

                        <input
                          type="text"
                          placeholder="e.g. Students Win National Hackathon"
                          value={articleHeading}
                          onChange={(event) =>
                            setArticleHeading(event.target.value)
                          }
                          minLength={3}
                          maxLength={200}
                          required
                        />

                        <label>Article Content</label>

                        <textarea
                          placeholder="Write the article paragraph here..."
                          value={articleContent}
                          onChange={(event) =>
                            setArticleContent(event.target.value)
                          }
                          rows={7}
                          minLength={10}
                          required
                        />

                        <button
                          type="submit"
                          disabled={creatingArticle}
                        >
                          {creatingArticle ? "Saving..." : "Save Article"}
                        </button>
                      </form>
                    </div>
                  )}

                  {/* ARTICLE LIST */}

                  {loadingArticles ? (
                    <p>Loading articles...</p>
                  ) : articles.length === 0 ? (
                    <div className="newsletter-empty">
                      <h3>No Articles Yet</h3>
                      <p>Add your first article to this newsletter.</p>
                    </div>
                  ) : (
                    <div className="article-list">
                      {articles.map((article) => (
<div
  key={article.id}
  className={
    selectedArticleIds.includes(article.id)
      ? "article-item article-selected"
      : "article-item"
  }
>

  <div className="article-item-header">

    <div className="article-heading-group">

      {canManageSections && (

        <input
          type="checkbox"
          className="article-select-checkbox"
          checked={
            selectedArticleIds.includes(article.id)
          }
          onChange={() =>
            toggleArticleSelection(article.id)
          }
          disabled={bulkCategorizing}
          aria-label={`Select article: ${article.heading}`}
        />

      )}

      <h3>{article.heading}</h3>

    </div>

                            <span className="newsletter-status">
                              {article.status}
                            </span>
                          </div>

                          {/* ORIGINAL ARTICLE CONTENT */}

<p className="article-content">
  {article.content}
</p>
{/* ==========================================
    ARTICLE CATEGORIZATION
========================================== */}

<div className="article-category-panel">

  <label className="article-category-label">
    Newsletter Category
  </label>

  {canManageSections ? (

    <>

      <div className="article-category-controls">

        <select
          aria-label={`Category for ${article.heading}`}
          value={
            articleCategoryDrafts[article.id] ??
            article.section_id ??
            ""
          }
          onChange={(event) => {

            setArticleCategoryDrafts((previous) => ({
              ...previous,
              [article.id]: event.target.value,
            }));

            setArticleCategoryMessages((previous) => ({
              ...previous,
              [article.id]: "",
            }));

          }}
          disabled={
            loadingSections ||
            sectionBusy ||
            savingArticleCategoryId !== null
          }
        >

          <option value="">
            -- Uncategorized --
          </option>

          {sections.map((section) => (

            <option
              key={section.id}
              value={section.id}
            >

              {section.name}

              {!section.is_visible
                ? " (Hidden)"
                : ""}

            </option>

          ))}

        </select>

        <button
          type="button"
          onClick={() =>
            saveArticleCategory(article.id)
          }
          disabled={
            loadingSections ||
            sectionBusy ||
            savingArticleCategoryId !== null ||
            (
              articleCategoryDrafts[article.id] ??
              article.section_id ??
              ""
            ) === (article.section_id || "")
          }
        >

          {savingArticleCategoryId === article.id
            ? "Saving..."
            : "Save Category"}

        </button>

      </div>

    </>

  ) : (

    <p className="article-category-readonly">

      {
        sections.find(
          (section) =>
            section.id === article.section_id
        )?.name || "Uncategorized"
      }

    </p>

  )}
{/* ==========================================
    AI CATEGORY SUGGESTION
========================================== */}

{canManageSections && (

  <div className="ai-category-section">

    {/* AI SUGGESTION BUTTON */}

    <button
      type="button"
      className="ai-category-btn"
      onClick={() =>
        suggestArticleCategory(article.id)
      }
      disabled={
        sectionBusy ||
        suggestingCategoryId !== null ||
        savingArticleCategoryId !== null ||
        generatingArticleId !== null ||
        savingGeneratedArticle ||
        !sections.some(
          (section) => section.is_visible
        )
      }
    >

      {suggestingCategoryId === article.id
        ? "✨ Analyzing Article..."
        : "✨ AI Suggest Category"}

    </button>

    {/* AI RECOMMENDATION PANEL */}

    {aiCategorySuggestions[article.id] && (

      <div className="ai-category-suggestion">

        <div className="ai-category-header">

          <span className="ai-category-icon">
            ✨
          </span>

          <h4>AI Category Recommendation</h4>

        </div>

        {aiCategorySuggestions[article.id].section_id ? (

          <>

            <p className="ai-category-name">

              {
                sections.find(
                  (section) =>
                    section.id ===
                    aiCategorySuggestions[article.id].section_id
                )?.name ||
                aiCategorySuggestions[article.id].section_name
              }

            </p>

            <p className="ai-category-reason">

              <strong>Reason: </strong>

              {
                aiCategorySuggestions[article.id].reason
              }

            </p>

            <div className="ai-category-actions">

              <button
                type="button"
                className="accept-category-btn"
                onClick={() =>
                  acceptCategorySuggestion(article.id)
                }
                disabled={
                  sectionBusy ||
                  savingArticleCategoryId !== null ||
                  suggestingCategoryId !== null ||
                  !sections.some(
                    (section) =>
                      section.id ===
                      aiCategorySuggestions[article.id].section_id &&
                      section.is_visible
                  )
                }
              >

                ✓ Accept Suggestion

              </button>

              <button
                type="button"
                className="secondary-btn"
                onClick={() =>
                  dismissCategorySuggestion(article.id)
                }
              >

                Dismiss

              </button>

            </div>

          </>

        ) : (

          <>

            <p className="ai-category-no-match">

              No suitable category found.

            </p>

            <p className="ai-category-reason">

              {
                aiCategorySuggestions[article.id].reason
              }

            </p>

            <button
              type="button"
              className="secondary-btn"
              onClick={() =>
                dismissCategorySuggestion(article.id)
              }
            >

              Dismiss

            </button>

          </>

        )}

      </div>

    )}

    {/* AI CATEGORIZATION ERROR */}

    {aiCategoryErrors[article.id] && (

      <p
        className="ai-category-error"
        role="alert"
      >

        {aiCategoryErrors[article.id]}

      </p>

    )}

  </div>

)}
  {/* CURRENT SAVED CATEGORY */}

  <div className="article-category-status">

    <span
      className={
        article.section_id
          ? "category-badge assigned"
          : "category-badge unassigned"
      }
    >

      {article.section_id
        ? "Categorized"
        : "Uncategorized"}

    </span>

    {sections.find(
      (section) =>
        section.id === article.section_id
    )?.is_visible === false && (

      <span className="category-badge hidden-category">

        Hidden Section

      </span>

    )}

  </div>

  {/* SUCCESS OR ERROR MESSAGE */}

  {articleCategoryMessages[article.id] && (

    <p
      className="message"
      role="status"
    >

      {articleCategoryMessages[article.id]}

    </p>

  )}

</div>
{/* AI ARTICLE GENERATION */}

{["admin", "editor"].includes(selectedWorkspace.role) && (
  <div className="article-ai-section">

    <button
      type="button"
      onClick={() => generateArticleWithAI(article)}
      disabled={
  generatingArticleId !== null ||
  savingGeneratedArticle ||
  suggestingCategoryId !== null
}
    >
      {generatingArticleId === article.id
        ? "✨ Generating..."
        : "✨ Generate with AI"}
    </button>

    {/* GENERATED ARTICLE PREVIEW */}

    {editingArticleId === article.id && (
      <div className="ai-preview">

        <h4>AI-Generated Article Preview</h4>

        <p>
          Review and edit the generated content before saving.
        </p>

        <textarea
          value={generatedArticleContent}
          onChange={(event) =>
            setGeneratedArticleContent(event.target.value)
          }
          rows={8}
          disabled={savingGeneratedArticle}
        />

        <div className="ai-preview-actions">

          <button
            type="button"
            onClick={() => saveGeneratedArticle(article)}
            disabled={savingGeneratedArticle}
          >
            {savingGeneratedArticle
              ? "Saving..."
              : "Save AI Article"}
          </button>

          <button
            type="button"
            className="secondary-btn"
            onClick={() => {
              setEditingArticleId(null);
              setGeneratedArticleContent("");
            }}
            disabled={savingGeneratedArticle}
          >
            Cancel
          </button>

        </div>
      </div>
    )}

  </div>
)}

                          <p className="article-date">
                            Created:{" "}
                            {article.created_at
                              ? new Date(
                                  article.created_at
                                ).toLocaleDateString()
                              : "Unknown"}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {message && <p className="message">{message}</p>}
                </div>
              </div>
            ) : (
              <>
                <div className="section-header">
                  <h3>Newsletters</h3>

                  {["admin", "editor"].includes(
                    selectedWorkspace.role
                  ) && (
                    <button
                      onClick={() => {
                        setShowNewsletterForm(!showNewsletterForm);
                        setMessage("");
                      }}
                    >
                      {showNewsletterForm
                        ? "Cancel"
                        : "+ Create Newsletter"}
                    </button>
                  )}
                </div>

                {/* CREATE NEWSLETTER FORM */}

                {showNewsletterForm && (
                  <div className="newsletter-form">
                    <h3>Create New Newsletter</h3>

                    <p>
                      Create a newsletter for your department.
                      You can add articles and photographs later.
                    </p>

                    <form onSubmit={createNewsletter}>
                      <input
                        type="text"
                        placeholder="e.g. ECE Department Newsletter — November 2026"
                        value={newsletterTitle}
                        onChange={(event) =>
                          setNewsletterTitle(event.target.value)
                        }
                        minLength={3}
                        maxLength={200}
                        required
                      />

                      <button
                        type="submit"
                        disabled={creatingNewsletter}
                      >
                        {creatingNewsletter
                          ? "Creating..."
                          : "Create Newsletter"}
                      </button>
                    </form>
                  </div>
                )}

                {/* NEWSLETTER LIST */}

                {loadingNewsletters ? (
                  <p>Loading newsletters...</p>
                ) : newsletters.length === 0 ? (
                  <div className="newsletter-empty">
                    <h3>No Newsletters Yet</h3>
                    <p>
                      Create your first newsletter to get started.
                    </p>
                  </div>
                ) : (
                  <div className="newsletter-list">
                    {newsletters.map((newsletter) => (
                      <div
                        key={newsletter.id}
                        className="newsletter-item"
                      >
                        <div>
                          <h3>{newsletter.title}</h3>

                          <p>
                            Created:{" "}
                            {newsletter.created_at
                              ? new Date(
                                  newsletter.created_at
                                ).toLocaleDateString()
                              : "Unknown"}
                          </p>

                          <span className="newsletter-status">
                            {newsletter.status}
                          </span>
                        </div>

                        <button
                          onClick={() => openNewsletter(newsletter)}
                        >
                          Open Newsletter →
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {message && <p className="message">{message}</p>}
              </>
            )}
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // MAIN DASHBOARD
  // ==========================================

  return (
    <div className="container dashboard-container">
      <header className="app-header">
        <div>
          <h1>NewsCraft AI</h1>

          <p className="subtitle">
            AI-Powered Newsletter Automation System
          </p>
        </div>

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <div className="welcome-card">
        <h2>Welcome to your Dashboard!</h2>

        <p>
          Logged in as: <strong>{session.user.email}</strong>
        </p>
      </div>

 {/* ==========================================
    GMAIL INTEGRATION
========================================== */}

<div className="dashboard-card gmail-card">
  <div className="section-header">
    <h2>Gmail Integration</h2>

    <span
      className={
        gmailStatus.connected
          ? "gmail-badge connected"
          : "gmail-badge disconnected"
      }
    >
      {gmailStatus.connected ? "Connected" : "Not Connected"}
    </span>
  </div>

  {gmailLoading ? (
    <p>Checking Gmail connection...</p>
  ) : gmailStatus.connected ? (
    <>
      <p>Your Gmail account is connected to NewsCraft AI.</p>

      <p>
        <strong>Connected account:</strong>{" "}
        {gmailStatus.email}
      </p>

      <p>Browse emails from your connected Gmail account.</p>

      {/* VIEW / HIDE GMAIL INBOX */}

      <button
        type="button"
        onClick={() => {
          if (showGmailInbox) {
            gmailRequestId.current += 1;
            setShowGmailInbox(false);
          } else {
  resetGmailPagination();

  // Load newsletters for the import dropdown
  loadAllNewsletters();

  // Load Gmail messages
  loadGmailMessages(null, 1);
}
        }}
        disabled={loadingGmailMessages}
      >
        {loadingGmailMessages
          ? "Loading Emails..."
          : showGmailInbox
          ? "Hide Gmail Inbox"
          : "View Gmail Inbox"}
      </button>
    </>
  ) : (
    <>
      <p>
        Connect your Gmail account to import department
        achievements, faculty updates, and event emails
        directly into your newsletters.
      </p>

      <button
        type="button"
        onClick={connectGmail}
        disabled={gmailConnecting}
      >
        {gmailConnecting ? "Connecting..." : "Connect Gmail"}
      </button>
    </>
  )}

  {/* GMAIL STATUS / ERROR MESSAGE */}

  {gmailMessage && (
    <p className="message">{gmailMessage}</p>
  )}
</div>
    {/* ==========================================
    GMAIL INBOX
========================================== */}

{gmailStatus.connected && showGmailInbox && (
  <div className="dashboard-card gmail-inbox">

    <div className="section-header">
      <h2>Gmail Inbox</h2>

      <button
        type="button"
        onClick={() =>
          loadGmailMessages(
            gmailPageTokens[gmailPage - 1] || null,
            gmailPage
          )
        }
        disabled={loadingGmailMessages}
      >
        {loadingGmailMessages ? "Refreshing..." : "Refresh"}
      </button>
    </div>

    <p>
      Search, filter and select emails for your newsletter.
    </p>

    {/* SEARCH AND FILTERS */}

    <div className="gmail-filters">

      <div className="gmail-filter-field gmail-search-field">
        <label htmlFor="gmail-search">
          Search Emails
        </label>

        <input
          id="gmail-search"
          type="search"
          placeholder="Search subject, sender or email content..."
          value={gmailSearch}
          onChange={(event) =>
            setGmailSearch(event.target.value)
          }
        />
      </div>

      <div className="gmail-filter-field">
        <label htmlFor="gmail-start-date">
          From Date
        </label>

        <input
          id="gmail-start-date"
          type="date"
          value={gmailStartDate}
          max={gmailEndDate || undefined}
          onChange={(event) =>
            setGmailStartDate(event.target.value)
          }
        />
      </div>

      <div className="gmail-filter-field">
        <label htmlFor="gmail-end-date">
          To Date
        </label>

        <input
          id="gmail-end-date"
          type="date"
          value={gmailEndDate}
          min={gmailStartDate || undefined}
          onChange={(event) =>
            setGmailEndDate(event.target.value)
          }
        />
      </div>

      <button
        type="button"
        className="gmail-clear-btn"
        onClick={clearGmailFilters}
      >
        Clear Filters
      </button>

    </div>

    {/* RESULTS AND PAGE SIZE */}

    <div className="gmail-results-bar">

      <p>
        Showing{" "}
        <strong>{gmailMessages.length}</strong>
        {" "}emails on page{" "}
        <strong>{gmailPage}</strong>
        {gmailResultEstimate > 0 && (
          <>
            {" "}— approximately{" "}
            <strong>{gmailResultEstimate}</strong>
            {" "}matching emails
          </>
        )}
      </p>

      <div className="gmail-page-size">

        <label htmlFor="gmail-page-size">
          Emails per page:
        </label>

        <select
          id="gmail-page-size"
          value={gmailPageSize}
          onChange={(event) => {
            setGmailPageSize(Number(event.target.value));
          }}
        >
          <option value={10}>10</option>
          <option value={20}>20</option>
          <option value={50}>50</option>
        </select>

      </div>
    </div>

    {/* EMAIL LIST */}

    {loadingGmailMessages ? (
      <p>Loading emails...</p>
    ) : gmailMessages.length === 0 ? (
      <div className="gmail-empty">
        <h3>No Emails Found</h3>
        <p>
          Try changing your search or date filters.
        </p>
      </div>
    ) : (
      <div className="gmail-message-list">

        {gmailMessages.map((email) => (
          <div
            key={email.id}
            className="gmail-message"
          >

            <label className="gmail-checkbox">
              <input
                type="checkbox"
                checked={selectedEmails.includes(email.id)}
                onChange={() =>
                  toggleEmailSelection(email.id)
                }
                aria-label={`Select email: ${email.subject}`}
              />
            </label>

            <div className="gmail-message-content">

              <h3>{email.subject}</h3>

              <p>
                <strong>From:</strong> {email.from}
              </p>

              <p>
                <strong>Date:</strong>{" "}
                {email.date
                  ? new Date(email.date).toLocaleString()
                  : "Unknown"}
              </p>

              <p className="gmail-snippet">
                {email.snippet}
              </p>

              <button
                type="button"
                className="preview-email-btn"
                onClick={() =>
                  viewFullEmail(email.id)
                }
              >
                View Full Email
              </button>

            </div>
          </div>
        ))}

      </div>
    )}

    {/* SERVER-SIDE PAGINATION */}

    {(gmailPage > 1 || gmailNextPageToken) && (
      <div className="gmail-pagination">

        <button
          type="button"
          className="gmail-page-btn"
          disabled={
            gmailPage === 1 || loadingGmailMessages
          }
          onClick={previousGmailPage}
        >
          ← Previous
        </button>

        <span>
          Page <strong>{gmailPage}</strong>
        </span>

        <button
          type="button"
          className="gmail-page-btn"
          disabled={
            !gmailNextPageToken || loadingGmailMessages
          }
          onClick={nextGmailPage}
        >
          Next →
        </button>

      </div>
    )}

{/* ==========================================
    IMPORT SELECTED EMAILS
========================================== */}

{selectedEmails.length > 0 && (
  <div className="gmail-selection">

    <h3>Import Emails into Newsletter</h3>

    <p>
      <strong>{selectedEmails.length}</strong>{" "}
      email(s) selected
    </p>

    {/* CHOOSE NEWSLETTER */}

    <label htmlFor="import-newsletter">
      Choose Newsletter
    </label>

    <select
      id="import-newsletter"
      value={importNewsletterId}
      onChange={(event) => {
        setImportNewsletterId(event.target.value);
      }}
      disabled={importingEmails}
    >
      <option value="">
        -- Select Newsletter --
      </option>

      {allNewsletters.map((newsletter) => (
        <option
          key={newsletter.id}
          value={newsletter.id}
        >
          {newsletter.title}
          {newsletter.workspace_name
            ? ` (${newsletter.workspace_name})`
            : ""}
        </option>
      ))}
    </select>

    {/* IMPORT BUTTON */}

    <button
      type="button"
      onClick={importSelectedEmails}
      disabled={
        importingEmails ||
        !importNewsletterId ||
        selectedEmails.length === 0
      }
    >
      {importingEmails
        ? "Importing Emails..."
        : `Import ${selectedEmails.length} Email(s)`}
    </button>

    {/* CLEAR SELECTION */}

    <button
      type="button"
      className="secondary-btn"
      onClick={() => {
        setSelectedEmails([]);
        setImportMessage("");
      }}
      disabled={importingEmails}
    >
      Clear Selection
    </button>

    {/* SUCCESS / ERROR MESSAGE */}

    {importMessage && (
      <p className="message">
        {importMessage}
      </p>
    )}

  </div>
)}

  </div>
)}


      {/* ==========================================
          FULL EMAIL PREVIEW POPUP
      ========================================== */}

      {showEmailPreview && (
        <div
          className="email-preview-overlay"
          onClick={closeEmailPreview}
        >
          <div
            className="email-preview-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Email preview"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="email-preview-header">
              <h2>Email Preview</h2>

              <button
                type="button"
                className="close-preview-btn"
                onClick={closeEmailPreview}
              >
                ✕
              </button>
            </div>

            {loadingPreview ? (
              <p>Loading full email...</p>
            ) : previewError ? (
              <p className="message">
                Unable to load email: {previewError}
              </p>
            ) : previewEmail ? (
              <>
                <h3>{previewEmail.subject || "No Subject"}</h3>

                <p>
                  <strong>From:</strong>{" "}
                  {previewEmail.from || "Unknown"}
                </p>

                <p>
                  <strong>Date:</strong>{" "}
                  {previewEmail.date
                    ? new Date(previewEmail.date).toLocaleString()
                    : "Unknown"}
                </p>

                <hr />

<div className="email-preview-body">
  {previewEmail.body
    ? previewEmail.body
        .replace(/\[https?:\/\/[^\]]+\]/g, "")
        .replace(/https?:\/\/\S+/g, "")
        .replace(/[ \t]{2,}/g, " ")
        .trim()
    : "No email content available."}
</div>
              </>
            ) : null}
          </div>
        </div>
      )}

      {/* ==========================================
          CREATE WORKSPACE
      ========================================== */}

      <div className="dashboard-card">
        <h2>Create Newsletter Workspace</h2>

        <p>
          Create a shared workspace for your department's newsletter team.
        </p>

        <form onSubmit={createWorkspace}>
          <input
            type="text"
            placeholder="e.g. ECE Newsletter Team"
            value={workspaceName}
            onChange={(event) => setWorkspaceName(event.target.value)}
            minLength={3}
            maxLength={100}
            required
          />

          <button type="submit" disabled={workspaceLoading}>
            {workspaceLoading
              ? "Creating..."
              : "Create Workspace"}
          </button>
        </form>
      </div>

      {/* ==========================================
          WORKSPACES
      ========================================== */}

      <div className="dashboard-card">
        <h2>My Workspaces</h2>

        {fetchingWorkspaces ? (
          <p>Loading workspaces...</p>
        ) : workspaces.length === 0 ? (
          <p>No workspaces created yet.</p>
        ) : (
          <div className="workspace-list">
            {workspaces.map((workspace) => (
              <button
                key={workspace.id}
                className="workspace-item"
                onClick={() => openWorkspace(workspace.id)}
                disabled={loadingWorkspace}
              >
                <div>
                  <h3>{workspace.name}</h3>

                  <p>
                    Your Role: <strong>{workspace.role}</strong>
                  </p>
                </div>

                <span className="workspace-arrow">→</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {loadingWorkspace && (
        <p className="message">Opening workspace...</p>
      )}

      {message && <p className="message">{message}</p>}
    </div>
  );
}

export default App;