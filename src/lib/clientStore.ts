import { Course, CourseDocument, DocumentChunk } from '../types';

export const SEED_COURSES: Course[] = [
  {
    id: 'cs212',
    code: 'CS-212',
    title: 'Data Structures & Algorithms (NUST SEECS)',
    instructor: 'Dr. Muhammad Imran',
    documentsCount: 2,
  },
  {
    id: 'ee221',
    code: 'EE-221',
    title: 'Digital Logic Design',
    instructor: 'Engr. Ayesha Malik',
    documentsCount: 1,
  },
  {
    id: 'se311',
    code: 'SE-311',
    title: 'Software Engineering Requirements & Architecture',
    instructor: 'Dr. Usman Qamar',
    documentsCount: 1,
  },
];

export const SEED_DOCUMENTS: CourseDocument[] = [
  {
    id: 'doc-cs212-lec4',
    courseId: 'cs212',
    courseName: 'CS-212 Data Structures & Algorithms',
    fileName: 'CS212_Lecture04_RedBlackTrees_Asymptotics.pdf',
    fileSize: 1048576,
    mimeType: 'application/pdf',
    uploadedAt: '2026-03-01T09:00:00Z',
    pageCount: 3,
    extractedText: `Course: CS-212 Data Structures & Algorithms
Lecture 04: Asymptotic Analysis and Red-Black Trees
Instructor: Dr. Muhammad Imran, NUST SEECS

Page 1: Introduction to Self-Balancing Binary Search Trees
Standard Binary Search Trees (BST) have worst-case lookup time O(n) when keys are inserted in sorted order, degenerating into a linked list. To guarantee logarithmic upper bound O(log n) for search, insert, and delete operations, balanced search trees enforce structural invariants.

Page 2: Red-Black Tree Properties
A Red-Black Tree is a binary search tree with one extra bit of storage per node (its color: RED or BLACK).
The five critical properties:
1. Every node is either red or black.
2. The root is black.
3. Every leaf (NIL sentinel) is black.
4. If a node is red, then both its children are black (no two consecutive red nodes on any path).
5. For each node, all simple paths from the node to descendant leaves contain the same number of black nodes (black-height bh(x)).

Page 3: Height Invariant and Mathematical Proof
Lemma: A Red-Black tree with n internal nodes has height at most 2 * log2(n + 1).
Proof by Induction:
Subtree rooted at any node x contains at least 2^(bh(x)) - 1 internal nodes.
Since at least half the nodes on any simple path must be black, bh(root) >= h/2.
Therefore: n >= 2^(h/2) - 1 => log2(n + 1) >= h/2 => h <= 2 * log2(n + 1). Q.E.D.`,
    status: 'ready',
    containsMath: true,
    blocks: [
      {
        id: 'blk-1',
        type: 'heading',
        content: 'CS-212 Lecture 04: Red-Black Trees and Invariants',
        page: 1,
      },
      {
        id: 'blk-2',
        type: 'equation',
        content: 'h <= 2 * log2(n + 1)',
        latex: 'h \\le 2\\log_2(n + 1)',
        page: 3,
      },
    ],
    chunks: [
      {
        id: 'chunk-cs212-lec4-1',
        documentId: 'doc-cs212-lec4',
        documentName: 'CS212_Lecture04_RedBlackTrees_Asymptotics.pdf',
        courseId: 'cs212',
        pageNumber: 1,
        sectionTitle: 'BST Degeneration vs Balanced Guarantees',
        content:
          'Standard BSTs degenerate to O(n) linked lists when sorted. Red-Black trees enforce strict structural invariants to guarantee O(log n) worst-case search, insert, and delete.',
      },
      {
        id: 'chunk-cs212-lec4-2',
        documentId: 'doc-cs212-lec4',
        documentName: 'CS212_Lecture04_RedBlackTrees_Asymptotics.pdf',
        courseId: 'cs212',
        pageNumber: 2,
        sectionTitle: 'Five Invariant Properties of Red-Black Trees',
        content:
          'Five invariants: 1. Nodes red or black. 2. Root is black. 3. Leaves (NIL) black. 4. Red node children are black. 5. Equal black-height bh(x) along all root-to-leaf simple paths.',
      },
      {
        id: 'chunk-cs212-lec4-3',
        documentId: 'doc-cs212-lec4',
        documentName: 'CS212_Lecture04_RedBlackTrees_Asymptotics.pdf',
        courseId: 'cs212',
        pageNumber: 3,
        sectionTitle: 'Height Invariant & Induction Proof Lemma',
        content:
          'Lemma: A Red-Black tree with n internal nodes has height h <= 2*log2(n + 1). Proof uses induction on black height bh(x), proving any subtree contains at least 2^(bh(x)) - 1 internal nodes.',
      },
    ],
  },
  {
    id: 'doc-cs212-lab3',
    courseId: 'cs212',
    courseName: 'CS-212 Data Structures & Algorithms',
    fileName: 'CS212_Lab03_TaskSheet_BST_Rotations.pdf',
    fileSize: 524288,
    mimeType: 'application/pdf',
    uploadedAt: '2026-03-02T14:30:00Z',
    pageCount: 2,
    extractedText: `CS-212 Lab 03: BST Balancing via Left and Right Rotations
Submission Deadline: Monday, 11:59 PM
Department of Computing, SEECS, NUST

Task 1: Implement Left-Rotate(T, x) in C++ or Python with O(1) pointer updates.
Task 2: Implement Right-Rotate(T, y) ensuring symmetry.
Task 3: Verify that tree in-order traversal remains strictly monotonic after arbitrary rotation sequences.
Grading Criteria:
- Correctness and edge cases (x is root, x has parent): 40%
- Proper maintenance of parent pointers: 30%
- In-order invariance unit tests: 30%`,
    status: 'ready',
    containsMath: true,
    blocks: [],
    chunks: [
      {
        id: 'chunk-cs212-lab3-1',
        documentId: 'doc-cs212-lab3',
        documentName: 'CS212_Lab03_TaskSheet_BST_Rotations.pdf',
        courseId: 'cs212',
        pageNumber: 1,
        sectionTitle: 'Lab 03 Balancing via Pointer Rotations',
        content:
          'Lab 03 tasks: Implement O(1) Left-Rotate and Right-Rotate. Maintain parent pointers when node is root or child. Test in-order traversal monotonicity.',
      },
    ],
  },
];

const LOCAL_DOCS_KEY = 'abhogiparhai_local_documents_v1';

export function getLocalDocuments(): CourseDocument[] {
  try {
    const stored = localStorage.getItem(LOCAL_DOCS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore
  }
  return SEED_DOCUMENTS;
}

export function saveLocalDocument(doc: CourseDocument): void {
  try {
    const docs = getLocalDocuments();
    const filtered = docs.filter((d) => d.id !== doc.id);
    localStorage.setItem(LOCAL_DOCS_KEY, JSON.stringify([doc, ...filtered]));
  } catch (err) {
    console.warn('Failed to save document locally:', err);
  }
}
