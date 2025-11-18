import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  pdf,
} from '@react-pdf/renderer'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Collapse,
  Container,
  Fade,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material'
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore'
import ReplayIcon from '@mui/icons-material/Replay'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import PendingActionsRoundedIcon from '@mui/icons-material/PendingActionsRounded'
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded'
import './App.css'

const API_URL =
  'https://demotemma-Thiernobalde95.pythonanywhere.com/api/questionaree/questions'

const RESPONSE_OPTIONS = [
  {
    value: 'yes',
    label: 'Yes',
    icon: <CheckCircleRoundedIcon fontSize="small" />,
  },
  { value: 'no', label: 'No', icon: <CloseRoundedIcon fontSize="small" /> },
]

const pdfStyles = StyleSheet.create({
  page: {
    paddingTop: 40,
    paddingBottom: 40,
    paddingHorizontal: 36,
    backgroundColor: '#f4f6fb',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 700,
    marginBottom: 4,
    color: '#0f172a',
  },
  headerMeta: {
    fontSize: 10,
    color: '#6b7280',
    marginBottom: 16,
  },
  card: {
    marginBottom: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  questionText: {
    fontSize: 11,
    fontWeight: 600,
    color: '#111827',
    marginBottom: 6,
  },
  label: {
    fontSize: 9,
    fontWeight: 600,
    color: '#6b7280',
    marginBottom: 4,
  },
  yesNoRow: {
    flexDirection: 'row',
    fontSize: 10,
    color: '#374151',
    marginBottom: 6,
  },
  yesNoItem: {
    marginRight: 16,
  },
  chipAnswerYes: {
    backgroundColor: '#dcfce7',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 4,
  },
  chipAnswerLabel: {
    fontSize: 9,
    fontWeight: 600,
    color: '#15803d',
    marginBottom: 2,
  },
  chipAnswerText: {
    fontSize: 9,
    color: '#14532d',
    lineHeight: 1.4,
  },
})

const QuestionnairePdfDocument = ({ questions, responses }) => {
  const total = questions.length
  const answered = responses.filter(v => v !== null).length
  const open = total - answered

  return (
    <Document>
      <Page size="A4" style={pdfStyles.page} wrap>
        <View>
          <Text style={pdfStyles.headerTitle}>Reasoning</Text>
          <Text style={pdfStyles.headerMeta}>
            {`Totaal: ${total} vragen • Beantwoord: ${answered} • Open: ${open}`}
          </Text>
        </View>
        {questions.map((q, index) => {
          const response = responses[index]
          const yesChecked = response === 'yes'
          const noChecked = response === 'no'
          return (
            <View key={q.question} style={pdfStyles.card} wrap={false}>
              <Text style={pdfStyles.questionText}>{`${index + 1}. ${
                q.question
              }`}</Text>
              <Text style={pdfStyles.label}>Antwoord</Text>
              <View style={pdfStyles.yesNoRow}>
                <Text style={pdfStyles.yesNoItem}>{`[${
                  yesChecked ? 'x' : ' '
                }] Yes`}</Text>
                <Text style={pdfStyles.yesNoItem}>{`[${
                  noChecked ? 'x' : ' '
                }] No`}</Text>
              </View>
              {yesChecked && (
                <View style={pdfStyles.chipAnswerYes}>
                  <Text style={pdfStyles.chipAnswerLabel}>Toelichting</Text>
                  <Text style={pdfStyles.chipAnswerText}>{q.answer}</Text>
                </View>
              )}
            </View>
          )
        })}
      </Page>
    </Document>
  )
}

function App() {
  const [questions, setQuestions] = useState([])
  const [responses, setResponses] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isReview, setIsReview] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [cameFromReview, setCameFromReview] = useState(false)
  const [pdfLoading, setPdfLoading] = useState(false)
  const [pdfError, setPdfError] = useState(null)

  useEffect(() => {
    let isMounted = true

    async function fetchQuestions() {
      setLoading(true)
      setError(null)
      try {
        const { data } = await axios.get(API_URL)
        if (!isMounted) return
        setQuestions(data)
        setResponses(new Array(data.length).fill(null))
      } catch (err) {
        if (!isMounted) return
        setError('We konden de vragenlijst niet ophalen. Probeer het opnieuw.')
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchQuestions()

    return () => {
      isMounted = false
    }
  }, [refreshKey])

  const progressValue = useMemo(() => {
    if (!questions.length) return 0
    if (isReview) return 100
    return ((currentIndex + 1) / questions.length) * 100
  }, [questions.length, currentIndex, isReview])

  const currentQuestion = questions[currentIndex]

  const handleSelect = value => {
    setResponses(prev => {
      const next = [...prev]
      next[currentIndex] = value
      return next
    })
  }

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1)
      return
    }
    setIsReview(true)
    setCameFromReview(false)
  }

  const handleRestart = () => {
    setCurrentIndex(0)
    setIsReview(false)
    setResponses(new Array(questions.length).fill(null))
    setCameFromReview(false)
  }

  const handleEdit = index => {
    setCurrentIndex(index)
    setIsReview(false)
    setCameFromReview(true)
  }

  const unansweredCount = useMemo(
    () => responses.filter(value => value === null).length,
    [responses],
  )

  const handleRetry = () => {
    setRefreshKey(prev => prev + 1)
  }

  const handleGeneratePdf = async () => {
    if (!questions.length || pdfLoading) return
    try {
      setPdfError(null)
      setPdfLoading(true)
      const blob = await pdf(
        <QuestionnairePdfDocument
          questions={questions}
          responses={responses}
        />,
      ).toBlob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'questionnaire-summary.pdf'
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('PDF export failed', err)
      setPdfError('PDF genereren is mislukt. Probeer het opnieuw.')
    } finally {
      setPdfLoading(false)
    }
  }

  const handlePrev = () => {
    if (currentIndex === 0) return
    setCurrentIndex(prev => Math.max(0, prev - 1))
  }

  const handleGoToReview = () => {
    setIsReview(true)
    setCameFromReview(false)
  }

  const hasAnyAnswer = responses.some(value => value !== null)
  const showReviewShortcut = !isReview && (cameFromReview || hasAnyAnswer)
  const canGoPrev = currentIndex > 0

  const QuestionCard = () => (
    <Fade in key={currentQuestion.question} timeout={350}>
      <Card elevation={0} className="question-card">
        <CardContent>
          <Stack spacing={3}>
            <Box>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                mb={1}
              >
                <Typography variant="subtitle2" color="text.secondary">
                  Question {currentIndex + 1} of {questions.length}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Skipping is allowed
                </Typography>
              </Stack>
              <LinearProgress
                value={progressValue}
                variant="determinate"
                sx={{ height: 8, borderRadius: 99 }}
              />
            </Box>

            <Box>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                {currentQuestion.question}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Laat ons weten of dit op jouw situatie van toepassing is.
              </Typography>
            </Box>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              {RESPONSE_OPTIONS.map(option => {
                const selected = responses[currentIndex] === option.value
                return (
                  <Button
                    key={option.value}
                    variant={selected ? 'contained' : 'outlined'}
                    color={option.value === 'yes' ? 'success' : 'primary'}
                    startIcon={option.icon}
                    onClick={() => handleSelect(option.value)}
                    fullWidth
                  >
                    {option.label}
                  </Button>
                )
              })}
            </Stack>

            <Collapse in={responses[currentIndex] === 'yes'}>
              <Box className="answer-box">
                <Typography
                  variant="subtitle2"
                  color="success.main"
                  gutterBottom
                >
                  Aan te leveren toelichting
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {currentQuestion.answer}
                </Typography>
              </Box>
            </Collapse>

            <Stack spacing={2}>
              <Typography variant="body2" color="text.secondary">
                Je kunt altijd terug naar de review om antwoorden te wijzigen.
              </Typography>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                justifyContent="flex-end"
              >
                {canGoPrev && (
                  <Button
                    variant="outlined"
                    startIcon={<NavigateBeforeIcon />}
                    onClick={handlePrev}
                  >
                    Vorige
                  </Button>
                )}
                {showReviewShortcut && (
                  <Button
                    variant="outlined"
                    startIcon={<VisibilityRoundedIcon />}
                    onClick={handleGoToReview}
                  >
                    Terug naar review
                  </Button>
                )}
                <Button
                  variant="contained"
                  endIcon={<NavigateNextIcon />}
                  onClick={handleNext}
                  size="large"
                >
                  {currentIndex === questions.length - 1
                    ? 'Ga naar review'
                    : 'Volgende vraag'}
                </Button>
              </Stack>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Fade>
  )

  const ReviewPanel = () => (
    <Fade in timeout={350}>
      <Card elevation={0} className="question-card">
        <CardContent>
          <Stack spacing={3}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              spacing={2}
            >
              <Box>
                <Typography variant="h6" fontWeight={600}>
                  Review je antwoorden
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Controleer alles voor je het PDF-rapport genereert.
                </Typography>
              </Box>
              <Button
                variant="outlined"
                startIcon={<ReplayIcon />}
                onClick={handleRestart}
              >
                Reset antwoorden
              </Button>
            </Stack>

            <Box className="review-meta">
              <Typography variant="body2" color="text.secondary">
                {questions.length - unansweredCount} van {questions.length}{' '}
                vragen hebben een antwoord.
              </Typography>
            </Box>

            <Stack spacing={2}>
              {questions.map((item, index) => {
                const response = responses[index]
                const chipProps =
                  response === 'yes'
                    ? {
                        label: 'Yes',
                        color: 'success',
                        icon: <CheckCircleRoundedIcon fontSize="small" />,
                      }
                    : response === 'no'
                    ? {
                        label: 'No',
                        color: 'default',
                        icon: <CloseRoundedIcon fontSize="small" />,
                      }
                    : {
                        label: 'Open',
                        color: 'warning',
                        icon: <PendingActionsRoundedIcon fontSize="small" />,
                      }

                return (
                  <Box key={item.question} className="review-item">
                    <Box>
                      <Typography variant="subtitle2" gutterBottom>
                        {index + 1}. {item.question}
                      </Typography>
                      {response === 'yes' && (
                        <Typography variant="body2" color="text.secondary">
                          {item.answer}
                        </Typography>
                      )}
                    </Box>
                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      spacing={1}
                      alignItems="center"
                    >
                      <Chip variant="outlined" {...chipProps} />
                      <Button size="small" onClick={() => handleEdit(index)}>
                        Wijzig
                      </Button>
                    </Stack>
                  </Box>
                )
              })}
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Fade>
  )

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
      <Stack spacing={4}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={2}
        >
          <Box>
            <Typography variant="h4" fontWeight={600} gutterBottom>
              Onderwijs
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Vul de vragenlijst in en exporteer je antwoorden naar PDF.
            </Typography>
          </Box>
          <Button
            variant="contained"
            color="secondary"
            startIcon={
              pdfLoading ? (
                <CircularProgress color="inherit" size={18} />
              ) : (
                <DownloadOutlinedIcon />
              )
            }
            onClick={handleGeneratePdf}
            disabled={!questions.length || pdfLoading}
          >
            {pdfLoading ? 'Bezig...' : 'Genereer PDF'}
          </Button>
        </Stack>

        {pdfError && (
          <Alert severity="warning" onClose={() => setPdfError(null)}>
            {pdfError}
          </Alert>
        )}

        {loading && (
          <Card className="question-card" elevation={0}>
            <CardContent>
              <Stack
                spacing={2}
                alignItems="center"
                justifyContent="center"
                minHeight={220}
              >
                <CircularProgress />
                <Typography variant="body2" color="text.secondary">
                  Vragen worden opgehaald...
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        )}

        {error && !loading && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={handleRetry}>
                Opnieuw
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {!loading && !error && questions.length === 0 && (
          <Alert severity="info">
            Er zijn momenteel geen vragen beschikbaar.
          </Alert>
        )}

        {!loading && !error && questions.length > 0 && (
          <>{isReview ? <ReviewPanel /> : <QuestionCard />}</>
        )}
      </Stack>
    </Container>
  )
}

export default App
