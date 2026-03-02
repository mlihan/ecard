import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Send, Image as ImageIcon, X, Heart, GraduationCap, School, User, Trash2 } from 'lucide-react';

interface Message {
  id: number;
  teacher_id: string;
  student_name: string;
  message: string;
  image_url?: string;
  created_at: string;
}

const TEACHERS = [
  { id: 'ms-smith', name: 'Ms. Marrazi', subject: 'Class Teacher' },
  { id: 'mr-jones', name: 'Lane-先生', subject: '国語' },
  { id: 'mrs-davis', name: 'Mrs. Siriwardana', subject: 'Assistant' }
];

export default function App() {
  const [teacherId, setTeacherId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Form state
  const [studentName, setStudentName] = useState('');
  const [messageText, setMessageText] = useState('');
  const [imageFile, setImageFile] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteConfirmationId, setDeleteConfirmationId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        fetchMessages();
        setDeleteConfirmationId(null);
      } else {
        alert("Failed to delete message");
      }
    } catch (err) {
      console.error("Error deleting message:", err);
      alert("An error occurred while deleting the message");
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get('t');
    if (t && TEACHERS.find(teacher => teacher.id === t)) {
      setTeacherId(t);
    }
  }, []);

  useEffect(() => {
    if (teacherId) {
      fetchMessages();
    }
  }, [teacherId]);

  const fetchMessages = async () => {
    if (!teacherId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/messages/${teacherId}`);
      if (!res.ok) {
        const text = await res.text();
        console.error("Fetch error response:", text);
        throw new Error(`Server error: ${res.status}`);
      }
      const data = await res.json();
      setMessages(data);
    } catch (err) {
      console.error("Failed to fetch messages:", err);
      // Optional: show a toast or error message in UI
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageFile(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName || !messageText) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacher_id: teacherId,
          student_name: studentName,
          message: messageText,
          image_url: imageFile
        })
      });

      if (res.ok) {
        setIsModalOpen(false);
        setStudentName('');
        setMessageText('');
        setImageFile(null);
        fetchMessages();
      }
    } catch (err) {
      console.error("Failed to post message", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!teacherId) {
    return (
      <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center p-4 font-sans">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
          <div className="flex justify-center mb-6">
            <div className="bg-emerald-100 p-4 rounded-2xl">
              <School className="w-12 h-12 text-emerald-600" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-center text-gray-900 mb-2">G3Y Teacher Appreciation Card</h1>
          <p className="text-gray-500 text-center mb-8">Select a teacher to view their appreciation board</p>
          <div className="space-y-4">
            {TEACHERS.map(t => (
              <button
                key={t.id}
                onClick={() => {
                  window.history.pushState({}, '', `?t=${t.id}`);
                  setTeacherId(t.id);
                }}
                className="w-full flex items-center justify-between p-4 rounded-2xl border-2 border-gray-100 hover:border-emerald-500 hover:bg-emerald-50 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="bg-gray-100 p-2 rounded-lg group-hover:bg-emerald-200 transition-colors">
                    <User className="w-6 h-6 text-gray-600 group-hover:text-emerald-700" />
                  </div>
                  <div className="text-left">
                    <div className="font-semibold text-gray-900">{t.name}</div>
                    <div className="text-sm text-gray-500">{t.subject}</div>
                  </div>
                </div>
                <Plus className="w-5 h-5 text-gray-400 group-hover:text-emerald-600" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const currentTeacher = TEACHERS.find(t => t.id === teacherId);

  return (
    <div className="min-h-screen relative overflow-hidden font-sans">
      {/* Fun Classroom Background */}
      <div 
        className="fixed inset-0 z-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: `url('https://www.transparenttextures.com/patterns/cubes.png')`,
          backgroundColor: '#f0f4f8'
        }}
      />
      
      {/* Decorative Elements */}
      <div className="fixed top-20 -left-10 w-40 h-40 bg-yellow-200 rounded-full blur-3xl opacity-30 animate-pulse" />
      <div className="fixed bottom-20 -right-10 w-60 h-60 bg-emerald-200 rounded-full blur-3xl opacity-30 animate-pulse" />

      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200 px-4 py-4 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 p-2 rounded-xl shadow-lg shadow-emerald-200">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-900 leading-tight">
                For {currentTeacher?.name}
              </h1>
              <p className="text-xs md:text-sm text-gray-500 font-medium uppercase tracking-wider">
                Teacher Appreciation Board
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 md:px-6 md:py-3 rounded-full font-semibold shadow-lg shadow-emerald-200 transition-all flex items-center gap-2 active:scale-95"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Add to Board</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto p-4 md:p-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mb-4" />
            <p className="text-gray-500 font-medium">Loading messages...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-20 bg-white/50 backdrop-blur-sm rounded-3xl border-2 border-dashed border-gray-300">
            <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No messages yet</h2>
            <p className="text-gray-500 mb-6">Be the first to say something nice to {currentTeacher?.name}!</p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="text-emerald-600 font-semibold hover:underline"
            >
              Click here to add a message
            </button>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-6 space-y-6">
            {messages.map((msg, idx) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="break-inside-avoid bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all border border-gray-100 overflow-hidden group relative"
              >
                <button
                  onClick={() => setDeleteConfirmationId(msg.id)}
                  className="absolute top-3 right-3 z-20 bg-red-500/90 hover:bg-red-600 text-white p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all transform hover:scale-110 active:scale-95"
                  title="Delete post"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                {msg.image_url && (
                  <div className="relative overflow-hidden aspect-video sm:aspect-auto">
                    <img
                      src={msg.image_url}
                      alt="Student uploaded"
                      className="w-full object-cover max-h-96 group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
                <div className="p-6">
                  <p className="text-gray-800 text-lg leading-relaxed mb-4 whitespace-pre-wrap font-medium italic">
                    "{msg.message}"
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-emerald-600" />
                      </div>
                      <span className="font-bold text-gray-900">{msg.student_name}</span>
                    </div>
                    <span className="text-[10px] text-gray-400 uppercase tracking-widest">
                      {new Date(msg.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* Add Message Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">Add to Board</h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wider">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="e.g. Alex Johnson"
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-emerald-500 focus:ring-0 transition-all outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wider">
                    Your Message
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder={`Write something special for ${currentTeacher?.name}...`}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-emerald-500 focus:ring-0 transition-all outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wider">
                    Add a Photo (Optional)
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                      id="image-upload"
                    />
                    <label
                      htmlFor="image-upload"
                      className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 transition-all"
                    >
                      {imageFile ? (
                        <div className="relative w-full h-full p-2">
                          <img
                            src={imageFile}
                            alt="Preview"
                            className="w-full h-full object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setImageFile(null);
                            }}
                            className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full shadow-lg"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <ImageIcon className="w-8 h-8 text-gray-400 mb-2" />
                          <span className="text-sm text-gray-500">Click to upload a photo</span>
                        </>
                      )}
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-emerald-200 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  {isSubmitting ? (
                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Post to Board
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirmationId !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirmationId(null)}
              className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-8 text-center"
            >
              <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trash2 className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Delete Post?</h3>
              <p className="text-gray-500 mb-8">
                Are you sure you want to delete this message? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirmationId(null)}
                  className="flex-1 px-6 py-3 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirmationId)}
                  className="flex-1 px-6 py-3 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 transition-all shadow-lg shadow-red-200"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="relative z-10 py-12 px-4 text-center border-t border-gray-200 bg-white/50 backdrop-blur-sm mt-12">
        <p className="text-gray-500 font-medium">
          Made with ❤️ by the parents of MIS G3Y 2025-26
        </p>
      </footer>
    </div>
  );
}
