import React, { useState } from 'react';
import { X, BookOpen, Sparkles, FileText, Code2, Calculator, CheckCircle2, ArrowRight } from 'lucide-react';
import { Course, GeneratedArtifact } from '../types';

interface AssignmentMakerModalProps {
  isOpen: boolean;
  onClose: () => void;
  courses: Course[];
  selectedCourseId: string;
  university: string;
  onGenerateAssignment: (assignmentData: {
    title: string;
    type: 'lab_report' | 'assignment_draft' | 'formal_report' | 'study_notes';
    courseCode: string;
    studentName: string;
    studentId: string;
    topicOrQuestions: string;
  }) => void;
  isGenerating: boolean;
}

export const AssignmentMakerModal: React.FC<AssignmentMakerModalProps> = ({
  isOpen,
  onClose,
  courses,
  selectedCourseId,
  university,
  onGenerateAssignment,
  isGenerating,
}) => {
  const [assignmentType, setAssignmentType] = useState<'lab_report' | 'assignment_draft' | 'formal_report' | 'study_notes'>('lab_report');
  const [courseCode, setCourseCode] = useState(
    courses.find((c) => c.id === selectedCourseId)?.code || courses[0]?.code || 'CS-212'
  );
  const [title, setTitle] = useState('Lab Report 04: Self-Balancing Trees & Graph Traversal');
  const [studentName, setStudentName] = useState('Muhammad Ahmad');
  const [studentId, setStudentId] = useState('2022-SE-042');
  const [topicOrQuestions, setTopicOrQuestions] = useState(
    'Implement Red-Black Tree insertion and deletion. Provide asymptotic complexity proofs, test output tables, and comparison with AVL Trees.'
  );

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerateAssignment({
      title,
      type: assignmentType,
      courseCode,
      studentName,
      studentId,
      topicOrQuestions,
    });
  };

  const templates = [
    {
      id: 'lab_report' as const,
      label: 'Computer Science & Lab Report',
      icon: Code2,
      desc: 'Objectives, theory, verified code, test case tables, and complexity analysis.',
    },
    {
      id: 'assignment_draft' as const,
      label: 'Theoretical Problem Set / Homework',
      icon: Calculator,
      desc: 'Step-by-step mathematical derivations with LaTeX formulas and proofs.',
    },
    {
      id: 'formal_report' as const,
      label: 'Engineering Term Project Report',
      icon: FileText,
      desc: 'SRS specifications, architecture diagrams, methodology, and conclusion.',
    },
    {
      id: 'study_notes' as const,
      label: 'Comprehensive Exam Study Guide',
      icon: BookOpen,
      desc: 'Core theorem summaries, formula cheat sheets, and anticipated exam questions.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 space-y-5 my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-700 text-white shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Academic Assignment Maker</h2>
              <p className="text-xs text-slate-500">
                Generate university-standard assignments and lab reports with LaTeX math and code.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Template Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Select Assignment Template</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {templates.map((tpl) => {
                const Icon = tpl.icon;
                const isSelected = assignmentType === tpl.id;
                return (
                  <button
                    type="button"
                    key={tpl.id}
                    onClick={() => setAssignmentType(tpl.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-600'
                        : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-emerald-700' : 'text-slate-500'}`} />
                        {tpl.label}
                      </span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                    </div>
                    <p className="text-[11px] text-slate-500 leading-snug">{tpl.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Academic Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Course Code</label>
              <input
                type="text"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                placeholder="e.g. CS-212"
                required
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Student Name</label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Your Name"
                required
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Roll / Registration #</label>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g. 2022-CS-042"
                required
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
          </div>

          {/* Title */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Assignment Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Lab 04: Red-Black Tree Operations and Empirical Benchmark"
              required
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
            />
          </div>

          {/* Problem Statement or Specific Requirements */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Questions, Requirements & Specific Instructions
              </label>
              <span className="text-[10px] text-slate-400">Institutional standard: {university}</span>
            </div>
            <textarea
              rows={4}
              value={topicOrQuestions}
              onChange={(e) => setTopicOrQuestions(e.target.value)}
              placeholder="Paste the problem statement, lab questions, or assignment rubric here..."
              required
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="text-xs text-slate-600 hover:text-slate-800 font-semibold px-4 py-2 rounded-xl transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isGenerating}
              className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold py-2.5 px-5 rounded-xl transition-all shadow-xs disabled:opacity-50 cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Synthesizing Academic Assignment...</span>
                </>
              ) : (
                <>
                  <span>Generate Complete Assignment</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
