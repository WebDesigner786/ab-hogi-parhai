import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar, ActiveTab } from './components/Sidebar';
import { ChatWorkspace } from './components/ChatWorkspace';
import { DocumentsView } from './components/DocumentsView';
import { SocraticView } from './components/SocraticView';
import { RubricView } from './components/RubricView';
import { PdfToolkitView } from './components/PdfToolkitView';
import { ArtifactStudioView } from './components/ArtifactStudioView';
import { PrivacyView } from './components/PrivacyView';
import { UploadModal } from './components/UploadModal';
import { VoiceModal } from './components/VoiceModal';
import { DocumentInspectionModal } from './components/DocumentInspectionModal';
import { SettingsModal } from './components/SettingsModal';
import { AdminHubView } from './components/AdminHubView';
import { UserDashboardModal } from './components/UserDashboardModal';
import { AssignmentMakerModal } from './components/AssignmentMakerModal';
import { AiMemoryModal } from './components/AiMemoryModal';
import { GoogleAiSystemsModal } from './components/GoogleAiSystemsModal';
import { E2EEModal } from './components/E2EEModal';
import { intelligenceManager } from './lib/intelligenceProviders';
import { academicMemory } from './lib/academicMemory';
import { getLocalDocuments, SEED_COURSES } from './lib/clientStore';
import {
  ChatMessage,
  Course,
  CourseDocument,
  DocumentChunk,
  GeneratedArtifact,
  AuthUser,
  University,
} from './types';

export default function App() {
  // Navigation & View state
  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');

  // University & Course state
  const [university, setUniversity] = useState<University>('NUST');
  const [courses, setCourses] = useState<Course[]>(SEED_COURSES);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('cs212');
  const [strictGrounding, setStrictGrounding] = useState<boolean>(true);

  // Documents state
  const [documents, setDocuments] = useState<CourseDocument[]>(getLocalDocuments());
  const [inspectingDoc, setInspectingDoc] = useState<CourseDocument | null>(null);
  const [inspectInitialPage, setInspectInitialPage] = useState<number>(1);

  // Modals state
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState<boolean>(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState<boolean>(false);
  const [isUserDashboardOpen, setIsUserDashboardOpen] = useState<boolean>(false);
  const [isAssignmentMakerOpen, setIsAssignmentMakerOpen] = useState<boolean>(false);
  const [isAiMemoryOpen, setIsAiMemoryOpen] = useState<boolean>(false);
  const [isGoogleAiModalOpen, setIsGoogleAiModalOpen] = useState<boolean>(false);
  const [isE2eeModalOpen, setIsE2eeModalOpen] = useState<boolean>(false);
  const [selectedGoogleModel, setSelectedGoogleModel] = useState<string>('gemini-3.8-flash');
  const [activeRulesCount, setActiveRulesCount] = useState<number>(() => {
    try {
      return academicMemory.getRules().length;
    } catch {
      return 3;
    }
  });
  const [voiceTarget, setVoiceTarget] = useState<'chat' | 'socratic'>('chat');

  // Enterprise Auth & RBAC state
  const [currentUser, setCurrentUser] = useState<AuthUser>({
    id: 'usr-admin-1',
    name: 'Engr. Bilal Siddiqui',
    email: 'bilal.siddiqui@admin.nust.edu.pk',
    role: 'superadmin',
    university: 'NUST',
    tenantId: 'tenant-nust',
    department: 'Directorate of ICT & Academic Systems',
    studentId: 'DIR-ICT-001',
    twoFactorEnabled: true,
    ssoProvider: 'shibboleth',
    permissions: [
      'corpus:read',
      'corpus:write',
      'corpus:delete',
      'socratic:use',
      'rubric:evaluate',
      'rubric:calibrate',
      'pdf:use',
      'analytics:view_department',
      'billing:manage',
      'audit:view',
      'tenant:manage',
    ],
    createdAt: '2022-06-01T08:00:00Z',
  });
  const [allUsers, setAllUsers] = useState<AuthUser[]>([]);

  // Artifact Studio state
  const [activeArtifact, setActiveArtifact] = useState<GeneratedArtifact | null>(null);

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'assistant',
      text: `Assalam-o-Alaikum! Welcome to your **ABHOGIPARHAI** Academic Workspace.

I am grounded in your uploaded university course corpus (currently loaded with **CS-212 Data Structures & Algorithms** lecture slides on Red-Black Trees and Lab 03 Task Instructions).

How can I assist your study today?
- Ask questions about lecture slide proofs and asymptotic lemmas.
- Generate a formal laboratory report or code architecture.
- Audit your assignment against university grading rubrics.
- Brainstorm and outline ideas via our Socratic "Noted" partner.
- Merge, split, or organize assignment PDFs.
- Manage institutional governance, RBAC permissions, multi-tenancy, and dunning recovery in the **Administration Hub**.`,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);

  // Fetch initial courses, documents, and auth from server (with client cache fallback)
  const fetchDocuments = async () => {
    try {
      const [coursesRes, docsRes] = await Promise.all([
        fetch('/api/courses')
          .then((r) => (r.ok && (r.headers.get('content-type') || '').includes('application/json') ? r.json() : null))
          .catch(() => null),
        fetch('/api/documents')
          .then((r) => (r.ok && (r.headers.get('content-type') || '').includes('application/json') ? r.json() : null))
          .catch(() => null),
      ]);

      const fetchedDocs: CourseDocument[] =
        Array.isArray(docsRes) && docsRes.length > 0 ? docsRes : getLocalDocuments();
      setDocuments(fetchedDocs);

      const baseCourses: Course[] =
        Array.isArray(coursesRes) && coursesRes.length > 0 ? coursesRes : SEED_COURSES;

      setCourses(
        baseCourses.map((c) => ({
          ...c,
          documentsCount: fetchedDocs.filter((d: CourseDocument) => d.courseId === c.id).length,
        }))
      );
    } catch (err) {
      console.warn('Backend /api/documents unreachable, using client cache:', err);
      const local = getLocalDocuments();
      setDocuments(local);
      setCourses(
        SEED_COURSES.map((c) => ({
          ...c,
          documentsCount: local.filter((d: CourseDocument) => d.courseId === c.id).length,
        }))
      );
    }
  };

  const fetchAuth = async () => {
    try {
      const [meRes, usersRes] = await Promise.all([
        fetch('/api/auth/me')
          .then((r) => (r.ok && (r.headers.get('content-type') || '').includes('application/json') ? r.json() : null))
          .catch(() => null),
        fetch('/api/auth/users')
          .then((r) => (r.ok && (r.headers.get('content-type') || '').includes('application/json') ? r.json() : null))
          .catch(() => null),
      ]);
      if (meRes && meRes.id) setCurrentUser(meRes);
      if (Array.isArray(usersRes)) setAllUsers(usersRes);
    } catch (err) {
      console.warn('Failed to load auth users (using default superadmin):', err);
    }
  };

  useEffect(() => {
    fetchDocuments();
    fetchAuth();
  }, []);

  // Handle Send Chat Message with Self-Learning and Multi-Intelligence Fallback
  const handleSendMessage = async (text: string, attachedDocIds?: string[]) => {
    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toISOString(),
    };

    const currentHistory: { role: 'user' | 'model'; content: string }[] = messages.slice(-8).map((m) => ({
      role: (m.sender === 'user' ? 'user' : 'model') as 'user' | 'model',
      content: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setIsChatLoading(true);

    // AI Continuous Learning: Extract and adapt to student's commands & instructions
    const newLearnedRule = academicMemory.extractAndLearnFromMessage(text);
    if (newLearnedRule) {
      setActiveRulesCount(academicMemory.getRules().length);
    }

    const relevantChunks = documents
      .filter((d) => !selectedCourseId || d.courseId === selectedCourseId)
      .flatMap((d) => d.chunks);

    try {
      let data: any = null;
      let usedDirectIntelligence = false;

      // Try server endpoint first (Cloud Run / Netlify Function)
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            history: currentHistory,
            courseId: selectedCourseId,
            attachedDocIds: attachedDocIds || [],
            strictGrounding,
            strictCorpusOnly: strictGrounding,
            userRole: currentUser?.role || 'student',
            university,
          }),
        });

        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
          data = await res.json();
        }
      } catch {
        // Backend offline or running in pure Netlify static environment
      }

      // If backend failed or wasn't available, run resilient multi-intelligence directly
      if (!data || !data.reply) {
        usedDirectIntelligence = true;
        const directResult = await intelligenceManager.executeDirectChat({
          message: text,
          history: currentHistory,
          chunks: relevantChunks,
          university,
          strictGrounding,
        });

        data = {
          reply: directResult.reply,
          citations: directResult.citations,
          modelUsed: directResult.modelUsed,
          toolsExecuted: [
            {
              tool: 'AcademicMultiEngine',
              status: 'completed',
              message: `Processed via ${directResult.modelUsed}`,
              timestamp: new Date().toISOString(),
            },
          ],
        };
      }

      const assistantMsg: ChatMessage = {
        id: `msg-assistant-${Date.now()}`,
        sender: 'assistant',
        text: data.reply || 'Academic assistant response ready.',
        timestamp: new Date().toISOString(),
        citations: data.citations || [],
        toolsExecuted: data.toolsExecuted || [],
        artifact: data.artifact,
        modelUsed: data.modelUsed || (usedDirectIntelligence ? 'Client Multi-Engine' : 'Gemini 3.8 Flash'),
        learnedRuleInstruction: newLearnedRule ? newLearnedRule.instruction : undefined,
      };

      setMessages((prev) => [...prev, assistantMsg]);

      // If an artifact was generated (e.g. lab report), set it as current active artifact
      if (data.artifact) {
        setActiveArtifact(data.artifact);
      }
    } catch (err) {
      console.error('Chat error:', err);
      // Resilient fallback guarantees response even under worst network failure
      const fallbackResult = await intelligenceManager.executeDirectChat({
        message: text,
        history: currentHistory,
        chunks: relevantChunks,
        university,
        strictGrounding,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `msg-assistant-${Date.now()}`,
          sender: 'assistant',
          text: fallbackResult.reply,
          timestamp: new Date().toISOString(),
          citations: fallbackResult.citations,
          modelUsed: fallbackResult.modelUsed,
          learnedRuleInstruction: newLearnedRule ? newLearnedRule.instruction : undefined,
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Dedicated Assignment Generator handler
  const handleGenerateAssignment = (assignmentData: {
    title: string;
    type: 'lab_report' | 'assignment_draft' | 'formal_report' | 'study_notes';
    courseCode: string;
    studentName: string;
    studentId: string;
    topicOrQuestions: string;
  }) => {
    setIsAssignmentMakerOpen(false);
    const prompt = `Generate a complete, submission-ready university ${assignmentData.type.replace('_', ' ')} titled "${assignmentData.title}" for course ${assignmentData.courseCode} at ${university}.
Student: ${assignmentData.studentName} (${assignmentData.studentId})
Assignment Specification & Task Details:
${assignmentData.topicOrQuestions}`;

    handleSendMessage(prompt);
  };

  // Direct Corpus Search helper for DocumentsView
  const handleDirectSearchCorpus = async (query: string): Promise<{ chunk: DocumentChunk; score: number }[]> => {
    try {
      const res = await fetch('/api/corpus/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, courseId: selectedCourseId || undefined }),
      });
      const data = await res.json();
      return data.results || [];
    } catch (err) {
      console.error(err);
      return [];
    }
  };

  // Open Document Inspector
  const handleInspectDocument = (docId: string, pageNumber?: number) => {
    const doc = documents.find((d) => d.id === docId);
    if (doc) {
      setInspectingDoc(doc);
      setInspectInitialPage(pageNumber || 1);
    }
  };

  // Delete Document
  const handleDeleteDocument = async (docId: string) => {
    try {
      await fetch(`/api/documents/${docId}`, { method: 'DELETE' });
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
    } catch (err) {
      console.error(err);
    }
  };

  // Voice transcript handler
  const handleVoiceConfirm = (transcript: string) => {
    if (voiceTarget === 'chat') {
      setActiveTab('chat');
      handleSendMessage(transcript);
    }
  };

  // Open Artifact in Studio
  const handleOpenArtifactInStudio = (artifact: GeneratedArtifact) => {
    setActiveArtifact(artifact);
    setActiveTab('studio');
  };

  // Clear Corpus / Reset
  const handleClearCorpus = async () => {
    try {
      await fetch('/api/corpus/reset', { method: 'POST' });
      await fetchDocuments();
      setMessages([
        {
          id: `msg-reset-${Date.now()}`,
          sender: 'assistant',
          text: 'Workspace corpus reset. Default CS-212 lecture materials restored.',
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-100 text-slate-900 font-sans antialiased select-text">
      {/* Top Main Navigation Header */}
      <Header
        university={university as University}
        onUniversityChange={(u) => setUniversity(u)}
        courses={courses}
        selectedCourseId={selectedCourseId}
        onCourseChange={setSelectedCourseId}
        strictCorpusOnly={strictGrounding}
        onToggleStrictCorpus={() => setStrictGrounding(!strictGrounding)}
        onResetSession={handleClearCorpus}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        hasApiKey={true}
        currentUser={currentUser}
        onOpenUserDashboard={() => setIsUserDashboardOpen(true)}
        onOpenAdminHub={() => setActiveTab('admin')}
        onOpenAssignmentMaker={() => setIsAssignmentMakerOpen(true)}
        onOpenAiMemory={() => setIsAiMemoryOpen(true)}
        activeRulesCount={activeRulesCount}
        onOpenGoogleAiSystems={() => setIsGoogleAiModalOpen(true)}
        onOpenE2EE={() => setIsE2eeModalOpen(true)}
      />

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Academic Tools Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onTabSelect={(tab) => setActiveTab(tab)}
          documentCount={documents.length}
          hasActiveArtifact={!!activeArtifact}
          onQuickUploadClick={() => setIsUploadModalOpen(true)}
          currentUserRole={currentUser.role}
          onOpenGoogleAiSystems={() => setIsGoogleAiModalOpen(true)}
          onOpenE2EE={() => setIsE2eeModalOpen(true)}
        />

        {/* Dynamic Center Workspace View */}
        <main className="flex-1 flex flex-col h-full overflow-hidden">
          {activeTab === 'chat' && (
            <ChatWorkspace
              messages={messages}
              isLoading={isChatLoading}
              onSendMessage={handleSendMessage}
              onOpenVoiceModal={() => {
                setVoiceTarget('chat');
                setIsVoiceModalOpen(true);
              }}
              onOpenUploadModal={() => setIsUploadModalOpen(true)}
              onInspectDocument={handleInspectDocument}
              onOpenArtifactInStudio={handleOpenArtifactInStudio}
              documents={documents}
              strictGrounding={strictGrounding}
              onToggleStrictGrounding={() => setStrictGrounding(!strictGrounding)}
              onClearChat={() => setMessages([])}
              onOpenAssignmentMaker={() => setIsAssignmentMakerOpen(true)}
              onOpenAiMemory={() => setIsAiMemoryOpen(true)}
            />
          )}

          {activeTab === 'documents' && (
            <DocumentsView
              courses={courses}
              documents={documents}
              selectedCourseId={selectedCourseId}
              onSelectCourse={setSelectedCourseId}
              onOpenUploadModal={() => setIsUploadModalOpen(true)}
              onInspectDocument={(id) => handleInspectDocument(id, 1)}
              onDeleteDocument={handleDeleteDocument}
              onQueryWithDocument={(docName) => {
                setActiveTab('chat');
                handleSendMessage(`Explain the core concepts and lemmas covered in "${docName}".`);
              }}
              onDirectSearchCorpus={handleDirectSearchCorpus}
            />
          )}

          {activeTab === 'socratic' && (
            <SocraticView
              onOpenVoiceModal={() => {
                setVoiceTarget('socratic');
                setIsVoiceModalOpen(true);
              }}
              onDraftGenerated={(artifact) => {
                setActiveArtifact(artifact);
                setActiveTab('studio');
              }}
            />
          )}

          {activeTab === 'rubric' && <RubricView />}

          {activeTab === 'pdf_toolkit' && <PdfToolkitView documents={documents} />}

          {activeTab === 'studio' && (
            <ArtifactStudioView
              artifact={activeArtifact}
              onUpdateContent={(content) => {
                if (activeArtifact) {
                  setActiveArtifact({ ...activeArtifact, content });
                }
              }}
              university={university}
            />
          )}

          {activeTab === 'privacy' && <PrivacyView />}

          {activeTab === 'admin' && (
            <AdminHubView
              currentUser={currentUser}
              onUserSwitched={(switched) => setCurrentUser(switched)}
            />
          )}
        </main>
      </div>

      {/* Global Modals */}
      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        courses={courses}
        selectedCourseId={selectedCourseId}
        onUploadSuccess={(newDoc) => {
          setDocuments((prev) => [...prev, newDoc]);
          // Notify in chat
          setMessages((prev) => [
            ...prev,
            {
              id: `msg-upload-${Date.now()}`,
              sender: 'assistant',
              text: `Ingested and indexed **"${newDoc.fileName}"** (${newDoc.pageCount} pages, ${newDoc.chunks.length} chunks). It is now actively grounded for all questions in **${newDoc.courseName}**.`,
              timestamp: new Date().toISOString(),
            },
          ]);
        }}
      />

      <VoiceModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onConfirmTranscript={handleVoiceConfirm}
      />

      <DocumentInspectionModal
        document={inspectingDoc}
        initialPage={inspectInitialPage}
        onClose={() => setInspectingDoc(null)}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        university={university}
        onSelectUniversity={setUniversity}
        strictGrounding={strictGrounding}
        onToggleStrictGrounding={() => setStrictGrounding(!strictGrounding)}
        onClearCorpus={handleClearCorpus}
      />

      <UserDashboardModal
        isOpen={isUserDashboardOpen}
        onClose={() => setIsUserDashboardOpen(false)}
        currentUser={currentUser}
        onUpdateProfile={(updated) => setCurrentUser((prev) => ({ ...prev, ...updated }))}
        allUsers={allUsers}
        onSwitchUser={async (userId) => {
          try {
            const res = await fetch('/api/auth/switch', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ userId }),
            });
            const data = await res.json();
            if (data.success && data.user) {
              setCurrentUser(data.user);
            }
          } catch (err) {
            console.error(err);
          }
        }}
        onOpenAdminHub={() => {
          setIsUserDashboardOpen(false);
          setActiveTab('admin');
        }}
      />

      {/* Assignment Maker Modal */}
      <AssignmentMakerModal
        isOpen={isAssignmentMakerOpen}
        onClose={() => setIsAssignmentMakerOpen(false)}
        courses={courses}
        selectedCourseId={selectedCourseId}
        university={university}
        onGenerateAssignment={handleGenerateAssignment}
        isGenerating={isChatLoading}
      />

      {/* AI Memory & Continuous Self-Learning Directives Modal */}
      <AiMemoryModal
        isOpen={isAiMemoryOpen}
        onClose={() => {
          setIsAiMemoryOpen(false);
          setActiveRulesCount(academicMemory.getRules().length);
        }}
        university={university}
      />

      {/* Google AI Systems (All Public Google APIs) Hub */}
      <GoogleAiSystemsModal
        isOpen={isGoogleAiModalOpen}
        onClose={() => setIsGoogleAiModalOpen(false)}
        activeModel={selectedGoogleModel}
        onSelectModel={(modelId) => {
          setSelectedGoogleModel(modelId);
          intelligenceManager.setSelectedModel(modelId);
        }}
      />

      {/* End-to-End Encryption (AES-256-GCM / SHA-256 Zero-Knowledge) Hub */}
      <E2EEModal
        isOpen={isE2eeModalOpen}
        onClose={() => setIsE2eeModalOpen(false)}
      />
    </div>
  );
}
