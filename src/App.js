import React, { useState } from 'react';
import testsData from './tests_data.json';

const LanguageLevelTest = () => {
  const [currentScreen, setCurrentScreen] = useState('selection'); // selection, info, quiz, results
  const [selectedTest, setSelectedTest] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  const [testMetadata, setTestMetadata] = useState({
    name: '',
    email: '',
    language: '',
    level: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [infoError, setInfoError] = useState('');

  const languages = [
    { name: 'Anglais', flag: '🇬🇧' },
    { name: 'Espagnol', flag: '🇪🇸' },
    { name: 'Portuguais', flag: '🇵🇹' },
    { name: 'Italien', flag: '🇮🇹' },
    { name: 'Français', flag: '🇫🇷' }
  ];

  const handleStartTest = (testId) => {
    const test = testsData.tests.find(t => t.id === testId);
    setSelectedTest(test);
    setTestMetadata({
      ...testMetadata,
      language: test.language,
      level: test.level
    });
    setCurrentQuestion(0);
    setUserAnswers([]);
    setInfoError('');
    setCurrentScreen('info');
  };

  const handleStartQuiz = () => {
    if (!testMetadata.name.trim() || !testMetadata.email.trim()) {
      setInfoError('Veuillez remplir votre nom et email');
      return;
    }
    
    if (!testMetadata.email.includes('@')) {
      setInfoError('Veuillez entrer un email valide');
      return;
    }

    setInfoError('');
    setCurrentScreen('quiz');
  };

  const handleAnswerSelect = (answerIndex) => {
    const newAnswers = [...userAnswers];
    newAnswers[currentQuestion] = answerIndex;
    setUserAnswers(newAnswers);
  };

  const handleNextQuestion = () => {
    if (currentQuestion < selectedTest.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setCurrentScreen('results');
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const calculateScore = () => {
    let correct = 0;
    selectedTest.questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correct) {
        correct++;
      }
    });
    return Math.round((correct / selectedTest.questions.length) * 100);
  };

  const handleSubmitResults = async () => {
    setSubmitting(true);
    const score = calculateScore();
    const passed = score >= selectedTest.passingScore;

    try {
      // Option 1: Utiliser Formspree (gratuit, simple)
      const response = await fetch('https://formspree.io/f/xlgvojja', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: testMetadata.name,
          email: testMetadata.email,
          language: testMetadata.language,
          level: testMetadata.level,
          score: score,
          passed: passed,
          totalQuestions: selectedTest.questions.length,
          passingScore: selectedTest.passingScore
        })
      });

      if (response.ok) {
        setTimeout(() => {
          alert('✓ Résultats envoyés avec succès !');
        }, 500);
      } else {
        alert('Une erreur s\'est produite. Veuillez réessayer.');
      }
    } catch (error) {
      console.error('Erreur lors de l\'envoi:', error);
      alert('Erreur lors de l\'envoi. Veuillez réessayer.');
    }

    setSubmitting(false);
  };

  const handleRestart = () => {
    setCurrentScreen('selection');
    setSelectedTest(null);
    setCurrentQuestion(0);
    setUserAnswers([]);
    setTestMetadata({ name: '', email: '', language: '', level: '' });
  };

  const score = selectedTest ? calculateScore() : 0;
  const passed = score >= (selectedTest?.passingScore || 70);

  return (
    <div style={styles.container}>
      {/* SCREEN 1: SELECTION */}
      {currentScreen === 'selection' && (
        <div style={styles.screenContainer}>
          <div style={styles.header}>
            <h1 style={styles.title}>Test de Niveau</h1>
            <p style={styles.subtitle}>Évaluez votre niveau de langue</p>
          </div>

          <div style={styles.languageGrid}>
            {languages.map((lang) => {
              const tests = testsData.tests.filter(t => t.language === lang.name);
              return (
            <div key={lang.name} style={styles.languageCard}>
                  <div style={styles.flagContainer}>
                    <span style={styles.flag}>{lang.flag}</span>
                  </div>
                  <h3 style={styles.languageName}>{lang.name}</h3>
                  <div style={styles.levelButtons}>
                    {tests.map((test) => (
                      <button
                        key={test.id}
                        style={styles.levelButton}
                        onClick={() => handleStartTest(test.id)}
                      >
                        {test.level}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SCREEN 2: INFO (NOM & EMAIL) */}
      {currentScreen === 'info' && selectedTest && (
        <div style={styles.screenContainer}>
          <div style={styles.header}>
            <h2 style={styles.infoTitle}>{selectedTest.language} - {selectedTest.level}</h2>
            <p style={styles.infoSubtitle}>Avant de commencer, nous avons besoin de quelques informations</p>
          </div>

          <div style={styles.infoCard}>
            <form style={styles.infoForm} onSubmit={(e) => { e.preventDefault(); handleStartQuiz(); }}>
              <label style={styles.formLabel}>
                <span style={styles.labelText}>Prénom et nom</span>
                <input
                  type="text"
                  placeholder="Ex: Jean Dupont"
                  value={testMetadata.name}
                  onChange={(e) => {
                    setTestMetadata({ ...testMetadata, name: e.target.value });
                    setInfoError('');
                  }}
                  style={styles.formInput}
                  autoFocus
                />
              </label>

              <label style={styles.formLabel}>
                <span style={styles.labelText}>Email</span>
                <input
                  type="email"
                  placeholder="votre@email.com"
                  value={testMetadata.email}
                  onChange={(e) => {
                    setTestMetadata({ ...testMetadata, email: e.target.value });
                    setInfoError('');
                  }}
                  style={styles.formInput}
                />
              </label>

              {infoError && (
                <div style={styles.errorMessage}>{infoError}</div>
              )}

              <div style={styles.infoButtonGroup}>
                <button
                  type="button"
                  style={styles.cancelButton}
                  onClick={() => {
                    setCurrentScreen('selection');
                    setSelectedTest(null);
                    setTestMetadata({ name: '', email: '', language: '', level: '' });
                  }}
                >
                  Retour
                </button>
                <button
                  type="submit"
                  style={styles.startButton}
                >
                  Commencer le test →
                </button>
              </div>
            </form>

            <div style={styles.infoNote}>
              <p style={styles.noteText}>
                <strong>📧 À quoi ça sert?</strong> Nous vous enverrons vos résultats par email. Aucun spam, promis!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SCREEN 3: QUIZ */}
      {currentScreen === 'quiz' && selectedTest && (
        <div style={styles.screenContainer}>
          <div style={styles.quizHeader}>
            <div style={styles.progressBar}>
              <div
                style={{
                  ...styles.progressFill,
                  width: `${((currentQuestion + 1) / selectedTest.questions.length) * 100}%`
                }}
              />
            </div>
            <p style={styles.progressText}>
              Question {currentQuestion + 1} sur {selectedTest.questions.length}
            </p>
          </div>

          <div style={styles.questionContainer}>
            <h2 style={styles.question}>
              {selectedTest.questions[currentQuestion].question}
            </h2>

            <div style={styles.optionsContainer}>
              {selectedTest.questions[currentQuestion].options.map((option, idx) => (
                <button
                  key={idx}
                  style={{
                    ...styles.optionButton,
                    ...(userAnswers[currentQuestion] === idx
                      ? styles.optionButtonSelected
                      : {})
                  }}
                  onClick={() => handleAnswerSelect(idx)}
                >
                  <span style={styles.optionLetter}>
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span style={styles.optionText}>{option}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={styles.navigationButtons}>
            <button
              style={{
                ...styles.navButton,
                opacity: currentQuestion === 0 ? 0.5 : 1,
                cursor: currentQuestion === 0 ? 'not-allowed' : 'pointer'
              }}
              onClick={handlePreviousQuestion}
              disabled={currentQuestion === 0}
            >
              ← Précédent
            </button>

            <button
              style={styles.navButtonNext}
              onClick={handleNextQuestion}
              disabled={userAnswers[currentQuestion] === undefined}
            >
              {currentQuestion === selectedTest.questions.length - 1
                ? 'Voir les résultats'
                : 'Suivant →'}
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 3: RESULTS */}
      {currentScreen === 'results' && selectedTest && (
        <div style={styles.screenContainer}>
          <div style={styles.resultsContainer}>
            <div
              style={{
                ...styles.scoreCircle,
                ...(passed ? styles.scoreCirclePass : styles.scoreCircleFail)
              }}
            >
              <div style={styles.scoreValue}>{score}%</div>
              <div style={styles.scoreLabel}>
                {passed ? 'Réussi !' : 'À améliorer'}
              </div>
            </div>

            <h2 style={styles.resultTitle}>
              {testMetadata.language} - {testMetadata.level}
            </h2>

            <div style={styles.resultDetails}>
              <p style={styles.detailText}>
                Vous avez obtenu <strong>{score}%</strong> de bonnes réponses
              </p>
              <p style={styles.detailText}>
                Score minimum requis: <strong>{selectedTest.passingScore}%</strong>
              </p>
              {selectedTest.nextLevel && passed && (
                <p style={styles.successMessage}>
                  ✓ Vous pouvez passer au niveau suivant !
                </p>
              )}
            </div>

            <div style={styles.resultActions}>
              <p style={styles.infoTextSmall}>
                ✓ Résultats en cours d'envoi à <strong>{testMetadata.email}</strong>
              </p>

              <button
                style={styles.submitButton}
                onClick={handleSubmitResults}
                disabled={submitting}
              >
                {submitting ? 'Envoi en cours...' : '📧 Envoyer les résultats'}
              </button>

              <button style={styles.restartButton} onClick={handleRestart}>
                ↻ Refaire un autre test
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f5f5f5 0%, #ffffff 100%)',
    padding: '40px 20px',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  screenContainer: {
    maxWidth: '900px',
    margin: '0 auto',
  },
  header: {
    textAlign: 'center',
    marginBottom: '60px',
  },
  title: {
    fontSize: '48px',
    fontWeight: '700',
    color: '#1a1a1a',
    margin: '0 0 12px 0',
    letterSpacing: '-1px',
  },
  subtitle: {
    fontSize: '18px',
    color: '#666',
    margin: 0,
    fontWeight: '400',
  },
  languageGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '24px',
    marginBottom: '40px',
  },
  languageCard: {
    background: 'white',
    border: '1px solid #e0e0e0',
    borderRadius: '12px',
    padding: '28px',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
  },
  flagContainer: {
    fontSize: '48px',
    marginBottom: '16px',
    textAlign: 'center',
  },
  flag: {
    display: 'inline-block',
  },
  languageName: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#1a1a1a',
    margin: '0 0 20px 0',
  },
  levelButtons: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  levelButton: {
    padding: '14px 20px',
    background: '#f8f8f8',
    border: '1px solid #d0d0d0',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    color: '#333',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  quizHeader: {
    marginBottom: '40px',
  },
  progressBar: {
    height: '4px',
    background: '#e0e0e0',
    borderRadius: '2px',
    overflow: 'hidden',
    marginBottom: '12px',
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #4f46e5 0%, #7c3aed 100%)',
    transition: 'width 0.3s ease',
  },
  progressText: {
    fontSize: '13px',
    color: '#999',
    margin: 0,
    fontWeight: '500',
  },
  questionContainer: {
    background: 'white',
    borderRadius: '12px',
    padding: '40px',
    marginBottom: '40px',
    border: '1px solid #e0e0e0',
  },
  question: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#1a1a1a',
    margin: '0 0 32px 0',
    lineHeight: '1.4',
  },
  optionsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  optionButton: {
    padding: '16px 20px',
    background: '#f9f9f9',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    fontSize: '15px',
    textAlign: 'left',
  },
  optionButtonSelected: {
    background: '#eef2ff',
    borderColor: '#4f46e5',
  },
  optionLetter: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    background: '#4f46e5',
    color: 'white',
    borderRadius: '50%',
    fontWeight: '600',
    flexShrink: 0,
  },
  optionText: {
    flex: 1,
    color: '#333',
    fontWeight: '500',
  },
  navigationButtons: {
    display: 'flex',
    gap: '16px',
    justifyContent: 'center',
  },
  navButton: {
    padding: '14px 28px',
    background: 'white',
    border: '1px solid #d0d0d0',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  navButtonNext: {
    padding: '14px 28px',
    background: '#4f46e5',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  resultsContainer: {
    background: 'white',
    borderRadius: '16px',
    padding: '60px 40px',
    border: '1px solid #e0e0e0',
    textAlign: 'center',
  },
  scoreCircle: {
    width: '200px',
    height: '200px',
    borderRadius: '50%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 40px',
    background: '#f0f4ff',
    border: '3px solid #4f46e5',
  },
  scoreCirclePass: {
    background: '#f0fdf4',
    borderColor: '#10b981',
  },
  scoreCircleFail: {
    background: '#fef2f2',
    borderColor: '#ef4444',
  },
  scoreValue: {
    fontSize: '56px',
    fontWeight: '700',
    color: '#1a1a1a',
    lineHeight: '1',
  },
  scoreLabel: {
    fontSize: '14px',
    color: '#666',
    marginTop: '8px',
    fontWeight: '600',
  },
  resultTitle: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1a1a1a',
    margin: '0 0 28px 0',
  },
  resultDetails: {
    marginBottom: '40px',
  },
  detailText: {
    fontSize: '15px',
    color: '#555',
    margin: '12px 0',
    lineHeight: '1.6',
  },
  successMessage: {
    fontSize: '16px',
    color: '#10b981',
    fontWeight: '600',
    marginTop: '16px',
    padding: '16px',
    background: '#f0fdf4',
    borderRadius: '8px',
    margin: '20px 0 0 0',
  },
  emailForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginBottom: '32px',
    maxWidth: '400px',
    margin: '32px auto',
  },
  formLabel: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#333',
    textAlign: 'left',
  },
  formInput: {
    padding: '12px 14px',
    border: '1px solid #d0d0d0',
    borderRadius: '8px',
    fontSize: '14px',
    fontFamily: 'inherit',
  },
  submitButton: {
    padding: '14px 28px',
    background: '#4f46e5',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    marginTop: '8px',
  },
  infoTitle: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1a1a1a',
    margin: '0 0 12px 0',
    letterSpacing: '-0.5px',
  },
  infoSubtitle: {
    fontSize: '16px',
    color: '#666',
    margin: 0,
    fontWeight: '400',
  },
  infoCard: {
    background: 'white',
    borderRadius: '16px',
    padding: '48px',
    border: '1px solid #e0e0e0',
    maxWidth: '500px',
    margin: '0 auto',
  },
  infoForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  labelText: {
    display: 'block',
    fontSize: '15px',
    fontWeight: '600',
    color: '#333',
    marginBottom: '8px',
  },
  errorMessage: {
    padding: '12px 16px',
    background: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '8px',
    color: '#dc2626',
    fontSize: '14px',
    fontWeight: '500',
  },
  infoButtonGroup: {
    display: 'flex',
    gap: '12px',
    marginTop: '8px',
  },
  cancelButton: {
    padding: '14px 24px',
    background: '#f0f0f0',
    border: '1px solid #d0d0d0',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    flex: 1,
  },
  startButton: {
    padding: '14px 24px',
    background: '#4f46e5',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    flex: 1,
  },
  infoNote: {
    marginTop: '32px',
    paddingTop: '24px',
    borderTop: '1px solid #e0e0e0',
  },
  noteText: {
    fontSize: '13px',
    color: '#666',
    margin: 0,
    lineHeight: '1.6',
  },
  resultActions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginBottom: '24px',
  },
  infoTextSmall: {
    fontSize: '14px',
    color: '#555',
    margin: 0,
    padding: '16px',
    background: '#f9f9f9',
    borderRadius: '8px',
    fontWeight: '500',
  },
  restartButton: {
    padding: '12px 24px',
    background: '#f0f0f0',
    border: '1px solid #d0d0d0',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
};

export default LanguageLevelTest;
