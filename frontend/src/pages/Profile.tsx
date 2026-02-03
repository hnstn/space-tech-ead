import { useEffect, useState } from "react";
import { Container, Paper, Typography, Stack, Button, LinearProgress, Alert } from "@mui/material";
import { api } from "../app/api";
import { logout, getUser } from "../app/auth";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";

type Enrollment = {
  course: { id: number; title: string; summary: string };
  progress: { completed: number; total: number; percent: number };
};

export default function Profile() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const nav = useNavigate();
  const user = getUser();

  useEffect(() => {
    api.get("/me/").then(({ data }) => setEnrollments(data.enrollments));
  }, []);

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 6 }}>
      <Paper sx={{ p: 3, mb: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <div>
            <Typography variant="h5" sx={{ fontWeight: 900 }}>
              {user?.name}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8 }}>
              {user?.email}
            </Typography>
          </div>
          <Button
            onClick={() => {
              logout();
              nav("/");
            }}
            variant="outlined"
          >
            Sair
          </Button>
        </Stack>
      </Paper>

      {enrollments.length === 0 ? (
        <Paper sx={{ p: 3 }}>
          <Alert severity="info">
            Você ainda não está matriculado em nenhum curso. Vá na Home e escolha um curso em destaque.
          </Alert>
          <Button sx={{ mt: 2 }} component={RouterLink} to="/" variant="contained" startIcon={<AddIcon />}>
            Ver cursos em destaque
          </Button>
        </Paper>
      ) : (
        <Stack spacing={2}>
          {enrollments.map((e) => (
            <Paper key={e.course.id} sx={{ p: 3 }}>
              <Typography sx={{ fontWeight: 900 }}>{e.course.title}</Typography>
              <Typography variant="body2" sx={{ opacity: 0.85, mb: 2 }}>
                {e.course.summary}
              </Typography>
              <LinearProgress variant="determinate" value={e.progress.percent} />
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                {e.progress.completed}/{e.progress.total} concluídas ({e.progress.percent}%)
              </Typography>

              <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                <Button component={RouterLink} to={`/courses/${e.course.id}`} variant="contained">
                  Continuar
                </Button>
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}
    </Container>
  );
}
