import { useEffect, useMemo, useState } from "react";
import { useParams, Link as RouterLink } from "react-router-dom";
import {
  Container,
  Paper,
  Typography,
  Stack,
  Button,
  Chip,
  Divider,
  LinearProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Tooltip,
  Alert,
} from "@mui/material";

import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import SchoolIcon from "@mui/icons-material/School";
import PlaylistPlayIcon from "@mui/icons-material/PlaylistPlay";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import HowToRegIcon from "@mui/icons-material/HowToReg";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DoneAllIcon from "@mui/icons-material/DoneAll";

import { api } from "../app/api";

type Lesson = { id: number; title: string; order: number; content: string };
type Module = { id: number; title: string; order: number; lessons: Lesson[] };
type Course = {
  id: number;
  title: string;
  summary: string;
  level: string;
  duration_hours: number;
  featured: boolean;
  cover_url?: string | null;
  modules: Module[];
};

type CourseStatus = {
  enrolled: boolean;
  completed_lesson_ids: number[];
  progress: { completed: number; total: number; percent: number };
};

export default function CoursePage() {
  const { id } = useParams();
  const courseId = Number(id);

  const [course, setCourse] = useState<Course | null>(null);
  const [status, setStatus] = useState<CourseStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const completedSet = useMemo(() => new Set(status?.completed_lesson_ids ?? []), [status]);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [courseRes, statusRes] = await Promise.all([
        api.get(`/courses/${courseId}/`),
        api.get(`/courses/${courseId}/status/`),
      ]);
      setCourse(courseRes.data);
      setStatus(statusRes.data);
    } catch (e: any) {
      setError(e?.response?.data?.detail || "Não foi possível carregar o curso.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!Number.isFinite(courseId) || courseId <= 0) {
      setError("ID de curso inválido.");
      return;
    }
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  async function enroll() {
    if (!course) return;
    setBusy(true);
    setError(null);
    try {
      await api.post(`/courses/${course.id}/enroll/`);
      await loadAll();
    } catch (e: any) {
      setError(e?.response?.data?.detail || "Falha ao matricular.");
    } finally {
      setBusy(false);
    }
  }

  async function completeLesson(lessonId: number) {
    setBusy(true);
    setError(null);
    try {
      await api.post(`/lessons/${lessonId}/complete/`);
      await loadAll();
    } catch (e: any) {
      setError(e?.response?.data?.detail || "Falha ao concluir a aula.");
    } finally {
      setBusy(false);
    }
  }

  const totalLessons = useMemo(() => {
    if (!course) return 0;
    return course.modules.reduce((acc, m) => acc + (m.lessons?.length ?? 0), 0);
  }, [course]);

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, mb: 6 }}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6">Carregando curso...</Typography>
          <LinearProgress sx={{ mt: 2 }} />
        </Paper>
      </Container>
    );
  }

  if (!course) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, mb: 6 }}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6">Curso não encontrado</Typography>
          {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
          <Button sx={{ mt: 2 }} component={RouterLink} to="/app" startIcon={<ArrowBackIcon />}>
            Voltar ao perfil
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 6 }}>
      <Stack spacing={2}>
        <Button component={RouterLink} to="/app" startIcon={<ArrowBackIcon />} sx={{ alignSelf: "flex-start" }}>
          Voltar
        </Button>

        <Paper sx={{ p: 3 }}>
          <Stack spacing={1}>
            <Typography variant="h4" sx={{ fontWeight: 900 }}>
              {course.title}
            </Typography>

            <Typography sx={{ opacity: 0.85 }}>{course.summary}</Typography>

            <Stack direction="row" spacing={1} flexWrap="wrap">
              <Chip icon={<SchoolIcon />} label={course.level} />
              <Chip icon={<PlaylistPlayIcon />} label={`${course.duration_hours}h`} />
              <Chip label={`${totalLessons} aulas`} />
              {status?.enrolled ? <Chip color="success" label="Matriculado" /> : <Chip label="Não matriculado" />}
            </Stack>

            <Divider sx={{ my: 1.5 }} />

            {error && <Alert severity="error">{error}</Alert>}

            <Stack spacing={1}>
              <Typography sx={{ fontWeight: 800 }}>
                Progresso
              </Typography>
              <LinearProgress variant="determinate" value={status?.progress.percent ?? 0} />
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                {status?.progress.completed ?? 0}/{status?.progress.total ?? 0} concluídas ({status?.progress.percent ?? 0}%)
              </Typography>
            </Stack>

            {!status?.enrolled && (
              <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                <Button
                  variant="contained"
                  startIcon={<HowToRegIcon />}
                  onClick={enroll}
                  disabled={busy}
                >
                  Matricular
                </Button>
              </Stack>
            )}
          </Stack>
        </Paper>

        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 900, mb: 1 }}>
            Conteúdo do curso
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8, mb: 2 }}>
            Marque aulas como concluídas para avançar. (MVP)
          </Typography>

          {course.modules
            .slice()
            .sort((a, b) => a.order - b.order)
            .map((m) => (
              <Accordion key={m.id} defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography sx={{ fontWeight: 800 }}>
                      {m.order}. {m.title}
                    </Typography>
                    <Chip size="small" label={`${m.lessons.length} aulas`} />
                  </Stack>
                </AccordionSummary>
                <AccordionDetails>
                  <List dense>
                    {m.lessons
                      .slice()
                      .sort((a, b) => a.order - b.order)
                      .map((l) => {
                        const done = completedSet.has(l.id);
                        return (
                          <ListItem
                            key={l.id}
                            secondaryAction={
                              <Stack direction="row" spacing={1} alignItems="center">
                                <Tooltip title={done ? "Concluída" : "Marcar como concluída"}>
                                  <span>
                                    <IconButton
                                      onClick={() => completeLesson(l.id)}
                                      disabled={busy || !status?.enrolled || done}
                                      edge="end"
                                    >
                                      {done ? <DoneAllIcon /> : <CheckCircleIcon />}
                                    </IconButton>
                                  </span>
                                </Tooltip>
                              </Stack>
                            }
                          >
                            <ListItemIcon>
                              {done ? <CheckCircleIcon color="success" /> : <RadioButtonUncheckedIcon />}
                            </ListItemIcon>
                            <ListItemText
                              primary={`${l.order}. ${l.title}`}
                              secondary={l.content ? "Conteúdo disponível (MVP)" : "Conteúdo a ser publicado"}
                            />
                          </ListItem>
                        );
                      })}
                  </List>

                  {!status?.enrolled && (
                    <Alert severity="info" sx={{ mt: 2 }}>
                      Faça sua matrícula para acompanhar o progresso e concluir aulas.
                    </Alert>
                  )}
                </AccordionDetails>
              </Accordion>
            ))}
        </Paper>
      </Stack>
    </Container>
  );
}
