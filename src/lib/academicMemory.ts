/**
 * ABHOGIPARHAI Academic Memory & Continuous Self-Learning System
 * Learns from student commands, professor directives, university standards,
 * and coding/formatting preferences over time.
 */

export interface LearnedRule {
  id: string;
  category: 'formatting' | 'citation' | 'coding' | 'university' | 'pedagogy' | 'assignment';
  instruction: string;
  learnedAt: string;
  source: 'auto_extracted' | 'user_explicit';
}

export interface AcademicMemoryState {
  rules: LearnedRule[];
  university: string;
  preferredLanguage: string;
  citationStyle: 'IEEE' | 'APA' | 'Chicago' | 'ACM';
  activeAssignments: string[];
  totalTurnsLearned: number;
}

const STORAGE_KEY = 'abhogiparhai_academic_memory_v1';

const DEFAULT_RULES: LearnedRule[] = [
  {
    id: 'rule-default-1',
    category: 'formatting',
    instruction: 'Render all mathematical equations and formulas using precise LaTeX ($...$ inline, $$...$$ display).',
    learnedAt: new Date().toISOString(),
    source: 'user_explicit',
  },
  {
    id: 'rule-default-2',
    category: 'coding',
    instruction: 'Include asymptotic time and space complexity analysis (Big-O) with algorithm derivations.',
    learnedAt: new Date().toISOString(),
    source: 'user_explicit',
  },
  {
    id: 'rule-default-3',
    category: 'citation',
    instruction: 'Strictly cite course documents and lecture slides whenever factual assertions are made.',
    learnedAt: new Date().toISOString(),
    source: 'user_explicit',
  },
];

export class AcademicMemory {
  private state: AcademicMemoryState;

  constructor() {
    this.state = this.loadState();
  }

  private loadState(): AcademicMemoryState {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          rules: parsed.rules || DEFAULT_RULES,
          university: parsed.university || 'NUST Islamabad',
          preferredLanguage: parsed.preferredLanguage || 'Python',
          citationStyle: parsed.citationStyle || 'IEEE',
          activeAssignments: parsed.activeAssignments || [],
          totalTurnsLearned: parsed.totalTurnsLearned || 3,
        };
      }
    } catch {
      // Fall back to default
    }
    return {
      rules: DEFAULT_RULES,
      university: 'NUST Islamabad',
      preferredLanguage: 'Python',
      citationStyle: 'IEEE',
      activeAssignments: [],
      totalTurnsLearned: 3,
    };
  }

  private saveState(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (err) {
      console.warn('Failed to save academic memory:', err);
    }
  }

  public getState(): AcademicMemoryState {
    return { ...this.state };
  }

  public getRules(): LearnedRule[] {
    return [...this.state.rules];
  }

  public addRule(instruction: string, category: LearnedRule['category'] = 'pedagogy', source: 'auto_extracted' | 'user_explicit' = 'user_explicit'): LearnedRule {
    const trimmed = instruction.trim();
    // Avoid duplicate rules
    const existing = this.state.rules.find((r) => r.instruction.toLowerCase() === trimmed.toLowerCase());
    if (existing) {
      return existing;
    }

    const newRule: LearnedRule = {
      id: `rule-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category,
      instruction: trimmed,
      learnedAt: new Date().toISOString(),
      source,
    };

    this.state.rules.push(newRule);
    this.state.totalTurnsLearned += 1;
    this.saveState();
    return newRule;
  }

  public removeRule(id: string): void {
    this.state.rules = this.state.rules.filter((r) => r.id !== id);
    this.saveState();
  }

  public updateUniversity(uni: string): void {
    this.state.university = uni;
    this.saveState();
  }

  public updatePreferredLanguage(lang: string): void {
    this.state.preferredLanguage = lang;
    this.saveState();
  }

  public updateCitationStyle(style: 'IEEE' | 'APA' | 'Chicago' | 'ACM'): void {
    this.state.citationStyle = style;
    this.saveState();
  }

  /**
   * Autonomous Command & Preference Learner
   * Analyzes user message to see if user is establishing a persistent preference or rule
   */
  public extractAndLearnFromMessage(userMessage: string): LearnedRule | null {
    const text = userMessage.trim();
    const lower = text.toLowerCase();

    // Patterns for explicit teaching
    // "Remember that...", "Always...", "From now on...", "Never...", "My professor prefers..."
    const patterns = [
      { regex: /(?:remember\s+that|please\s+remember)\s+(.+)/i, category: 'pedagogy' as const },
      { regex: /(?:from\s+now\s+on|going\s+forward)[,\s]+(.+)/i, category: 'formatting' as const },
      { regex: /(?:always\s+(?:use|include|write|format))\s+(.+)/i, category: 'coding' as const },
      { regex: /(?:my\s+professor|my\s+instructor|in\s+my\s+class)\s+(?:prefers|wants|demands|requires)\s+(.+)/i, category: 'assignment' as const },
      { regex: /(?:cite|references?)\s+(?:in|using)\s+(ieee|apa|chicago|acm)\s*(?:format|style)?/i, category: 'citation' as const },
    ];

    for (const p of patterns) {
      const match = text.match(p.regex);
      if (match && match[1]) {
        let extracted = match[1].trim();
        // Clean trailing punctuation
        extracted = extracted.replace(/[.!?]+$/, '');
        if (extracted.length > 5 && extracted.length < 200) {
          const formattedInstruction = `Student preference: ${extracted}`;
          return this.addRule(formattedInstruction, p.category, 'auto_extracted');
        }
      }
    }

    // Detect programming language preferences
    if (lower.includes('i code in ') || lower.includes('write code in ') || lower.includes('prefer python') || lower.includes('prefer c++')) {
      if (lower.includes('python')) this.updatePreferredLanguage('Python');
      if (lower.includes('c++') || lower.includes('cpp')) this.updatePreferredLanguage('C++');
      if (lower.includes('java ') || lower.endsWith('java')) this.updatePreferredLanguage('Java');
      if (lower.includes('typescript') || lower.includes('javascript')) this.updatePreferredLanguage('TypeScript');
    }

    // Detect citation format preferences
    if (lower.includes('ieee format') || lower.includes('ieee citation')) {
      this.updateCitationStyle('IEEE');
    } else if (lower.includes('apa format') || lower.includes('apa citation')) {
      this.updateCitationStyle('APA');
    }

    return null;
  }

  /**
   * Generates a context block to inject into system instructions
   */
  public getPromptContext(): string {
    const rulesList = this.state.rules.map((r, i) => `${i + 1}. ${r.instruction}`).join('\n');
    return `<LEARNED_STUDENT_PREFERENCES>
University: ${this.state.university}
Preferred Code Language: ${this.state.preferredLanguage}
Citation Standard: ${this.state.citationStyle}
Learned Student & Course Rules (${this.state.rules.length} active directives):
${rulesList}
</LEARNED_STUDENT_PREFERENCES>`;
  }
}

export const academicMemory = new AcademicMemory();
