import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  getDoc,
  query,
  orderBy,
  setDoc,
} from 'firebase/firestore';
import {
  Clock,
  LogOut,
  Users,
  FileText,
  Key,
  Settings,
  BarChart,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
} from 'lucide-react';

// Firebase Configuration - GANTI DENGAN CONFIG ANDA
const firebaseConfig = {
  apiKey: 'AIzaSyDV53BfJORvChgea-ZrJDVpdSgRuHmE8BQ',
  authDomain: 'wpt-uniquip.firebaseapp.com',
  projectId: 'wpt-uniquip',
  storageBucket: 'wpt-uniquip.firebasestorage.app',
  messagingSenderId: '705676387466',
  appId: '1:705676387466:web:73e1903043aa2ad7823973',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Soal WPT dari dokumen
const defaultQuestions = [
  {
    no: 1,
    question:
      'Bulan lalu pada awal tahun ini adalah 1.Januari 2. Maret 3. Juli 4. Desember 5. Oktober',
    answer: '4',
  },
  {
    no: 2,
    question:
      'MENANGKAP adalah lawan kata dari 1. meletakkan 2. membebaskan 3. beresiko 4. berusaha 5. turun tingkat',
    answer: '2',
  },
  {
    no: 3,
    question:
      'Sebagian besar hal dibawah ini serupa satu sama lain. Manakah salah satu diantaranya yang kurang serupa dengan yang lain? 1. Januari 2. Agustus 3. Rabu 4. Oktober 5. Desember',
    answer: '3',
  },
  {
    no: 4,
    question:
      "Jawablah dengan menuliskan YA atau TIDAK. Apakah RSVP berarti 'jawablah yang tidak perlu'",
    answer: 'No',
  },
  {
    no: 5,
    question:
      'Dalam kelompok kata berikut, manakah kata yang berbeda dari kata yang lain? 1. pasukan 2. liga 3. berpartisipasi 4. pak 5. kelompok',
    answer: '3',
  },
  // Tambahkan soal lainnya sesuai dokumen...
];

const comparisonScore = {
  1: 59,
  2: 61,
  3: 64,
  4: 67,
  5: 69,
  6: 71,
  7: 73,
  8: 75,
  9: 78,
  10: 80,
  11: 81,
  12: 83,
  13: 86,
  14: 88,
  15: 90,
  16: 93,
  17: 95,
  18: 97,
  19: 98,
  20: 100,
  21: 102,
  22: 104,
  23: 106,
  24: 108,
  25: 111,
  26: 113,
  27: 114,
  28: 116,
  29: 118,
  30: 120,
  31: 121,
  32: 123,
  33: 125,
  34: 126,
  35: 128,
  36: 130,
  37: 132,
  38: 134,
  39: 136,
  40: 138,
  41: 140,
  42: 142,
  43: 143,
  44: 146,
};

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState(null);
  const [currentView, setCurrentView] = useState('login');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const role = userDoc.data().role;
          setUserRole(role);
          setCurrentView(
            role === 'admin' ? 'admin-dashboard' : 'respondent-info'
          );
        }
      } else {
        setUser(null);
        setUserRole(null);
        setCurrentView('login');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setCurrentView('login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600 flex items-center justify-center">
        <div className="text-white text-2xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {currentView === 'login' && <LoginPage setCurrentView={setCurrentView} />}
      {currentView === 'admin-dashboard' && (
        <AdminDashboard
          onLogout={handleLogout}
          setCurrentView={setCurrentView}
        />
      )}
      {currentView === 'respondent-info' && (
        <RespondentInfo
          setCurrentView={setCurrentView}
          onLogout={handleLogout}
        />
      )}
      {currentView === 'respondent-example' && (
        <ExampleQuestions setCurrentView={setCurrentView} />
      )}
      {currentView === 'respondent-test' && (
        <TestPage setCurrentView={setCurrentView} onLogout={handleLogout} />
      )}
      {currentView === 'test-complete' && (
        <TestComplete setCurrentView={setCurrentView} />
      )}
    </div>
  );
}

function LoginPage({ setCurrentView }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      setError('Login gagal. Periksa email dan password Anda.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="bg-yellow-500 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">WPT UniQuip</h1>
          <p className="text-gray-600">Wonderlic Personnel Test</p>
          <p className="text-sm text-gray-500 mt-2">
            PT. United Equipment Indonesia
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              placeholder="email@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-yellow-500 text-white py-3 rounded-lg font-semibold hover:bg-yellow-600 transition-colors"
          >
            Login
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
          <p>Demo Accounts:</p>
          <p className="mt-1">Admin: admin@uniquip.com / admin123</p>
          <p>Responden: user@uniquip.com / user123</p>
        </div>
      </div>
    </div>
  );
}

function AdminDashboard({ onLogout, setCurrentView }) {
  const [activeMenu, setActiveMenu] = useState('questions');

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-yellow-500 text-white shadow-lg">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <FileText className="w-8 h-8" />
            <div>
              <h1 className="text-xl font-bold">WPT UniQuip - Admin Panel</h1>
              <p className="text-xs text-yellow-100">
                PT. United Equipment Indonesia
              </p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center space-x-2 bg-yellow-600 px-4 py-2 rounded-lg hover:bg-yellow-700 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-4">
            <button
              onClick={() => setActiveMenu('questions')}
              className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                activeMenu === 'questions'
                  ? 'bg-yellow-500 text-white'
                  : 'hover:bg-gray-100'
              }`}
            >
              <FileText className="w-5 h-5" />
              <span>Soal</span>
            </button>
            <button
              onClick={() => setActiveMenu('answers')}
              className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors mt-2 ${
                activeMenu === 'answers'
                  ? 'bg-yellow-500 text-white'
                  : 'hover:bg-gray-100'
              }`}
            >
              <Key className="w-5 h-5" />
              <span>Kunci Jawaban</span>
            </button>
            <button
              onClick={() => setActiveMenu('settings')}
              className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors mt-2 ${
                activeMenu === 'settings'
                  ? 'bg-yellow-500 text-white'
                  : 'hover:bg-gray-100'
              }`}
            >
              <Settings className="w-5 h-5" />
              <span>Pengaturan</span>
            </button>
            <button
              onClick={() => setActiveMenu('users')}
              className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors mt-2 ${
                activeMenu === 'users'
                  ? 'bg-yellow-500 text-white'
                  : 'hover:bg-gray-100'
              }`}
            >
              <Users className="w-5 h-5" />
              <span>User</span>
            </button>
            <button
              onClick={() => setActiveMenu('results')}
              className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors mt-2 ${
                activeMenu === 'results'
                  ? 'bg-yellow-500 text-white'
                  : 'hover:bg-gray-100'
              }`}
            >
              <BarChart className="w-5 h-5" />
              <span>Hasil Test</span>
            </button>
          </div>

          <div className="md:col-span-3 bg-white rounded-lg shadow p-6">
            {activeMenu === 'questions' && <QuestionsManager />}
            {activeMenu === 'answers' && <AnswersManager />}
            {activeMenu === 'settings' && <SettingsManager />}
            {activeMenu === 'users' && <UsersManager />}
            {activeMenu === 'results' && <ResultsViewer />}
          </div>
        </div>
      </div>
    </div>
  );
}

function QuestionsManager() {
  const [questions, setQuestions] = useState([]);
  const [editing, setEditing] = useState(null);
  const [newQuestion, setNewQuestion] = useState({
    no: '',
    question: '',
    answer: '',
  });

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    const q = query(collection(db, 'questions'), orderBy('no'));
    const snapshot = await getDocs(q);
    setQuestions(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
  };

  const addQuestion = async () => {
    if (newQuestion.no && newQuestion.question && newQuestion.answer) {
      await addDoc(collection(db, 'questions'), {
        no: parseInt(newQuestion.no),
        question: newQuestion.question,
        answer: newQuestion.answer,
      });
      setNewQuestion({ no: '', question: '', answer: '' });
      loadQuestions();
    }
  };

  const updateQuestion = async (id, data) => {
    await updateDoc(doc(db, 'questions', id), data);
    setEditing(null);
    loadQuestions();
  };

  const deleteQuestion = async (id) => {
    if (confirm('Hapus soal ini?')) {
      await deleteDoc(doc(db, 'questions', id));
      loadQuestions();
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Manajemen Soal</h2>

      <div className="bg-yellow-50 p-4 rounded-lg mb-6">
        <h3 className="font-semibold mb-3 flex items-center">
          <Plus className="w-5 h-5 mr-2" />
          Tambah Soal Baru
        </h3>
        <div className="grid grid-cols-12 gap-3">
          <input
            type="number"
            placeholder="No"
            value={newQuestion.no}
            onChange={(e) =>
              setNewQuestion({ ...newQuestion, no: e.target.value })
            }
            className="col-span-1 px-3 py-2 border rounded-lg"
          />
          <input
            type="text"
            placeholder="Pertanyaan"
            value={newQuestion.question}
            onChange={(e) =>
              setNewQuestion({ ...newQuestion, question: e.target.value })
            }
            className="col-span-8 px-3 py-2 border rounded-lg"
          />
          <input
            type="text"
            placeholder="Jawaban"
            value={newQuestion.answer}
            onChange={(e) =>
              setNewQuestion({ ...newQuestion, answer: e.target.value })
            }
            className="col-span-2 px-3 py-2 border rounded-lg"
          />
          <button
            onClick={addQuestion}
            className="col-span-1 bg-yellow-500 text-white px-3 py-2 rounded-lg hover:bg-yellow-600"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {questions.map((q) => (
          <div key={q.id} className="border rounded-lg p-4 hover:bg-gray-50">
            {editing === q.id ? (
              <div className="grid grid-cols-12 gap-3">
                <input
                  type="number"
                  defaultValue={q.no}
                  className="col-span-1 px-3 py-2 border rounded"
                  onBlur={(e) =>
                    updateQuestion(q.id, { ...q, no: parseInt(e.target.value) })
                  }
                />
                <input
                  type="text"
                  defaultValue={q.question}
                  className="col-span-8 px-3 py-2 border rounded"
                  onBlur={(e) =>
                    updateQuestion(q.id, { ...q, question: e.target.value })
                  }
                />
                <input
                  type="text"
                  defaultValue={q.answer}
                  className="col-span-2 px-3 py-2 border rounded"
                  onBlur={(e) =>
                    updateQuestion(q.id, { ...q, answer: e.target.value })
                  }
                />
                <button
                  onClick={() => setEditing(null)}
                  className="col-span-1 text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <span className="font-semibold text-yellow-600">#{q.no}</span>
                  <p className="mt-1">{q.question}</p>
                  <span className="text-sm text-green-600 font-medium">
                    Jawaban: {q.answer}
                  </span>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setEditing(q.id)}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <Edit className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => deleteQuestion(q.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function AnswersManager() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Kunci Jawaban</h2>
      <div className="bg-yellow-50 p-6 rounded-lg">
        <p className="mb-4">
          Kunci jawaban terintegrasi dengan manajemen soal. Edit jawaban di menu
          Soal.
        </p>
        <div className="grid grid-cols-5 gap-3">
          {Object.entries(comparisonScore)
            .slice(0, 20)
            .map(([key, value]) => (
              <div
                key={key}
                className="bg-white p-3 rounded border text-center"
              >
                <div className="text-sm text-gray-600">Soal {key}</div>
                <div className="text-lg font-bold text-yellow-600">
                  Score: {value}
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

function SettingsManager() {
  const [settings, setSettings] = useState({ timeLimit: 12, passingScore: 20 });

  const saveSettings = async () => {
    await setDoc(doc(db, 'settings', 'test'), settings);
    alert('Pengaturan disimpan!');
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Pengaturan Test</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            Waktu Test (menit)
          </label>
          <input
            type="number"
            value={settings.timeLimit}
            onChange={(e) =>
              setSettings({ ...settings, timeLimit: parseInt(e.target.value) })
            }
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">
            Passing Score (minimal benar)
          </label>
          <input
            type="number"
            value={settings.passingScore}
            onChange={(e) =>
              setSettings({
                ...settings,
                passingScore: parseInt(e.target.value),
              })
            }
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>
        <button
          onClick={saveSettings}
          className="bg-yellow-500 text-white px-6 py-2 rounded-lg hover:bg-yellow-600 flex items-center space-x-2"
        >
          <Save className="w-5 h-5" />
          <span>Simpan Pengaturan</span>
        </button>
      </div>
    </div>
  );
}

function UsersManager() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Manajemen User</h2>
      <div className="bg-yellow-50 p-6 rounded-lg">
        <p>User management melalui Firebase Console.</p>
        <p className="mt-2">Untuk menambah user:</p>
        <ol className="list-decimal ml-5 mt-2 space-y-1">
          <li>Buka Firebase Console</li>
          <li>Pilih Authentication</li>
          <li>Tambah user dengan role di Firestore collection 'users'</li>
        </ol>
      </div>
    </div>
  );
}

function ResultsViewer() {
  const [results, setResults] = useState([]);

  useEffect(() => {
    loadResults();
  }, []);

  const loadResults = async () => {
    const snapshot = await getDocs(collection(db, 'results'));
    setResults(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Hasil Test</h2>
      <div className="space-y-3">
        {results.map((result) => (
          <div key={result.id} className="border rounded-lg p-4 bg-white">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-lg">{result.nama}</h3>
                <p className="text-sm text-gray-600">KTP: {result.ktp}</p>
                <p className="text-sm text-gray-600">Posisi: {result.posisi}</p>
                <p className="text-sm text-gray-600">
                  Tanggal: {result.tanggal}
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-yellow-600">
                  {result.score}/50
                </div>
                <div className="text-sm text-gray-600">
                  Comparison: {comparisonScore[result.score] || 'N/A'}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RespondentInfo({ setCurrentView, onLogout }) {
  const [formData, setFormData] = useState({
    nama: '',
    ktp: '',
    posisi: '',
    tanggal: new Date().toISOString().split('T')[0],
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    sessionStorage.setItem('respondentData', JSON.stringify(formData));
    setCurrentView('respondent-example');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-400 to-yellow-600 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-3">
              <div className="bg-yellow-500 p-3 rounded-full">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  Wonderlic Personnel Test
                </h1>
                <p className="text-sm text-gray-600">
                  PT. United Equipment Indonesia
                </p>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="text-gray-600 hover:text-gray-800"
            >
              <LogOut className="w-6 h-6" />
            </button>
          </div>

          <div className="mb-8 bg-yellow-50 p-6 rounded-lg">
            <h2 className="text-xl font-bold mb-3">
              Mengenai Wonderlic Personnel Test
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Ini merupakan tes untuk kemampuan memecahkan masalah. Tes ini
              mencakup berbagai jenis pertanyaan yang harus diselesaikan tanpa
              alat bantu seperti kalkulator atau alat sejenis. Silakan
              menyelesaikan Bagian Informasi dibawah ini, lalu bacalah dengan
              seksama Petunjuk dan kerjakanlah Contoh Pertanyaan.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              Bagian Informasi
            </h3>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nama Lengkap *
              </label>
              <input
                type="text"
                value={formData.nama}
                onChange={(e) =>
                  setFormData({ ...formData, nama: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nomor Identitas (KTP) *
              </label>
              <input
                type="text"
                value={formData.ktp}
                onChange={(e) =>
                  setFormData({ ...formData, ktp: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Melamar untuk Posisi *
              </label>
              <input
                type="text"
                value={formData.posisi}
                onChange={(e) =>
                  setFormData({ ...formData, posisi: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tanggal Test *
              </label>
              <input
                type="date"
                value={formData.tanggal}
                onChange={(e) =>
                  setFormData({ ...formData, tanggal: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-yellow-500 text-white py-3 rounded-lg font-semibold hover:bg-yellow-600 transition-colors text-lg"
            >
              Lanjutkan ke Petunjuk
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function ExampleQuestions({ setCurrentView }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-400 to-yellow-600 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h1 className="text-2xl font-bold mb-6 text-gray-800">
            Petunjuk dan Contoh Pertanyaan
          </h1>

          <div className="mb-8 bg-blue-50 p-6 rounded-lg">
            <h2 className="text-lg font-bold mb-3 text-blue-900">
              Petunjuk (Bacalah dengan seksama)
            </h2>
            <div className="text-gray-700 space-y-3">
              <p>
                Tes ini berisi <strong>50 pertanyaan</strong> yang secara
                bertahap menjadi semakin sulit. Anda tidak mungkin dapat
                menyelesaikan semua pertanyaan, tetapi selesaikan semampu Anda.
              </p>
              <p>
                Setelah Anda klik tombol "Mulai Test", Anda memiliki waktu{' '}
                <strong className="text-red-600">12 menit</strong> untuk memberi
                jawaban yang benar sebanyak mungkin.
              </p>
              <p>
                Kerjakan dengan teliti, namun jangan menghabiskan waktu lama
                pada setiap pertanyaan atau lewati pertanyaan itu. Pastikan Anda
                menulis jawaban pada kolom yang tersedia.
              </p>
            </div>
          </div>

          <div className="mb-8 bg-yellow-50 p-6 rounded-lg">
            <h2 className="text-lg font-bold mb-4 text-gray-800">
              Contoh Pertanyaan
            </h2>

            <div className="space-y-6">
              <div className="border-l-4 border-yellow-500 pl-4">
                <p className="font-medium mb-2">Contoh 1:</p>
                <p className="text-gray-700 mb-2">
                  MENUAI adalah lawan kata dari
                </p>
                <p className="text-sm text-gray-600">
                  1. mendapat 2. bersorak 3. melanjutkan 4. berada 5. menabur
                </p>
                <p className="mt-2 text-green-600 font-medium">
                  ✓ Jawaban: 5 (menabur)
                </p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4">
                <p className="font-medium mb-2">Contoh 2:</p>
                <p className="text-gray-700 mb-2">
                  Harga setiap kotak 'paper clip' adalah 23 rupiah. Berapa harga
                  4 kotak?
                </p>
                <p className="mt-2 text-green-600 font-medium">✓ Jawaban: 92</p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4">
                <p className="font-medium mb-2">Contoh 3:</p>
                <p className="text-gray-700 mb-2">
                  MINER MINOR - Apakah kata-kata ini
                </p>
                <p className="text-sm text-gray-600">
                  1. memiliki arti sama 2. memiliki arti berlawanan 3. tidak
                  memiliki arti sama atau berlawanan
                </p>
                <p className="mt-2 text-green-600 font-medium">
                  ✓ Jawaban: 3 (tidak memiliki arti sama atau berlawanan)
                </p>
              </div>
            </div>
          </div>

          <div className="bg-red-50 border-2 border-red-300 p-6 rounded-lg mb-6">
            <p className="text-red-800 font-bold text-center">
              ⚠️ Setelah Anda klik "Mulai Test", timer 12 menit akan langsung
              berjalan!
            </p>
          </div>

          <button
            onClick={() => setCurrentView('respondent-test')}
            className="w-full bg-yellow-500 text-white py-4 rounded-lg font-bold hover:bg-yellow-600 transition-colors text-xl"
          >
            Mulai Test
          </button>
        </div>
      </div>
    </div>
  );
}

function TestPage({ setCurrentView, onLogout }) {
  const [timeLeft, setTimeLeft] = useState(12 * 60); // 12 minutes in seconds
  const [answers, setAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [questions, setQuestions] = useState([
    {
      no: 1,
      question:
        'Bulan lalu pada awal tahun ini adalah: 1.Januari 2.Maret 3.Juli 4.Desember 5.Oktober',
      answer: '4',
    },
    {
      no: 2,
      question:
        'MENANGKAP adalah lawan kata dari: 1.meletakkan 2.membebaskan 3.beresiko 4.berusaha 5.turun tingkat',
      answer: '2',
    },
    {
      no: 3,
      question:
        'Sebagian besar hal dibawah ini serupa satu sama lain. Manakah yang kurang serupa? 1.Januari 2.Agustus 3.Rabu 4.Oktober 5.Desember',
      answer: '3',
    },
    {
      no: 4,
      question:
        "Jawablah dengan YA atau TIDAK. Apakah RSVP berarti 'jawablah yang tidak perlu'?",
      answer: 'No',
    },
    {
      no: 5,
      question:
        'Dalam kelompok kata berikut, manakah kata yang berbeda? 1.pasukan 2.liga 3.berpartisipasi 4.pak 5.kelompok',
      answer: '3',
    },
    // Tambahkan 45 soal lainnya dari dokumen
  ]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleSubmit = async () => {
    const respondentData = JSON.parse(
      sessionStorage.getItem('respondentData') || '{}'
    );

    let correctCount = 0;
    questions.forEach((q) => {
      if (answers[q.no] === q.answer) {
        correctCount++;
      }
    });

    const result = {
      ...respondentData,
      score: correctCount,
      comparisonScore: comparisonScore[correctCount] || 0,
      answers: answers,
      completedAt: new Date().toISOString(),
    };

    try {
      await addDoc(collection(db, 'results'), result);
      sessionStorage.setItem('testResult', JSON.stringify(result));
      setCurrentView('test-complete');
    } catch (error) {
      console.error('Error saving result:', error);
      alert(
        'Terjadi kesalahan saat menyimpan hasil. Silakan hubungi administrator.'
      );
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-yellow-500 text-white shadow-lg sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <FileText className="w-8 h-8" />
            <div>
              <h1 className="text-xl font-bold">WPT Test</h1>
              <p className="text-sm">
                Soal {currentQuestion + 1} dari {questions.length}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
                timeLeft < 60 ? 'bg-red-600' : 'bg-yellow-600'
              }`}
            >
              <Clock className="w-5 h-5" />
              <span className="font-bold text-lg">{formatTime(timeLeft)}</span>
            </div>
            <button
              onClick={handleSubmit}
              className="bg-green-600 px-4 py-2 rounded-lg hover:bg-green-700 font-semibold"
            >
              Submit Test
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-8">
          <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-800">
                Soal #{questions[currentQuestion]?.no}
              </h2>
              <span className="text-sm text-gray-600">
                {Object.keys(answers).length} dari {questions.length} terjawab
              </span>
            </div>
            <p className="text-lg text-gray-700 leading-relaxed">
              {questions[currentQuestion]?.question}
            </p>
          </div>

          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Jawaban Anda:
            </label>
            <input
              type="text"
              value={answers[questions[currentQuestion]?.no] || ''}
              onChange={(e) =>
                setAnswers({
                  ...answers,
                  [questions[currentQuestion].no]: e.target.value,
                })
              }
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent text-lg"
              placeholder="Ketik jawaban Anda di sini..."
            />
          </div>

          <div className="flex justify-between">
            <button
              onClick={() =>
                setCurrentQuestion(Math.max(0, currentQuestion - 1))
              }
              disabled={currentQuestion === 0}
              className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ← Sebelumnya
            </button>
            <button
              onClick={() =>
                setCurrentQuestion(
                  Math.min(questions.length - 1, currentQuestion + 1)
                )
              }
              disabled={currentQuestion === questions.length - 1}
              className="px-6 py-3 bg-yellow-500 text-white rounded-lg font-semibold hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Selanjutnya →
            </button>
          </div>

          <div className="mt-8 pt-6 border-t">
            <h3 className="font-semibold mb-3">Navigasi Soal:</h3>
            <div className="grid grid-cols-10 gap-2">
              {questions.map((q, idx) => (
                <button
                  key={q.no}
                  onClick={() => setCurrentQuestion(idx)}
                  className={`p-2 rounded text-sm font-medium ${
                    currentQuestion === idx
                      ? 'bg-yellow-500 text-white'
                      : answers[q.no]
                      ? 'bg-green-200 text-green-800'
                      : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  {q.no}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TestComplete({ setCurrentView }) {
  const result = JSON.parse(sessionStorage.getItem('testResult') || '{}');

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-12 h-12 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Test Selesai!
          </h1>
          <p className="text-gray-600">
            Terima kasih telah mengikuti Wonderlic Personnel Test
          </p>
        </div>

        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <h2 className="font-bold text-lg mb-4">Informasi Peserta:</h2>
          <div className="space-y-2 text-gray-700">
            <p>
              <span className="font-medium">Nama:</span> {result.nama}
            </p>
            <p>
              <span className="font-medium">KTP:</span> {result.ktp}
            </p>
            <p>
              <span className="font-medium">Posisi:</span> {result.posisi}
            </p>
            <p>
              <span className="font-medium">Tanggal:</span> {result.tanggal}
            </p>
          </div>
        </div>

        <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-6 mb-6">
          <h2 className="font-bold text-xl mb-4 text-center">
            Hasil Test Anda:
          </h2>
          <div className="text-center">
            <div className="text-6xl font-bold text-yellow-600 mb-2">
              {result.score}/50
            </div>
            <p className="text-gray-600 mb-4">Jawaban Benar</p>
            <div className="bg-white rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Comparison Score</p>
              <p className="text-3xl font-bold text-blue-600">
                {result.comparisonScore}
              </p>
            </div>
          </div>
        </div>

        <div className="text-center text-sm text-gray-600">
          <p>Hasil test telah disimpan dan akan ditinjau oleh tim HR.</p>
          <p className="mt-2">Anda akan dihubungi untuk tahap selanjutnya.</p>
        </div>

        <button
          onClick={() => {
            sessionStorage.clear();
            window.location.reload();
          }}
          className="w-full mt-6 bg-yellow-500 text-white py-3 rounded-lg font-semibold hover:bg-yellow-600 transition-colors"
        >
          Kembali ke Halaman Login
        </button>
      </div>
    </div>
  );
}

export default App;
