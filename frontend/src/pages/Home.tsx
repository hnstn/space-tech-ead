import { useEffect, useState } from "react";
import { Container, Grid, Paper, Typography, Button, Stack, Chip } from "@mui/material";
import NewspaperIcon from "@mui/icons-material/Newspaper";
import SchoolIcon from "@mui/icons-material/School";
import LoginIcon from "@mui/icons-material/Login";
import { Link as RouterLink } from "react-router-dom";
import { api } from "../app/api";
import { getUser } from "../app/auth";

type News = { id: number; title: string; excerpt: string; tag: string; created_at: string };
type Course = { id: number; title: string; summary: string; level: string; duration_hours: number; cover_url?: string };

export default function Home() {
  const [news, setNews] = useState<News[]>([]);
  const [featured, setFeatured] = useState<Course[]>([]);
  const user = getUser();

  useEffect(() => {
    api.get("/home/").then(({ data }) => {
      setNews(data.news);
      setFeatured(data.featured_courses);
    });
  }, []);

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 6 }}>
      <Paper sx={{ p: 4, mb: 3, background: "linear-gradient(90deg, rgba(124,77,255,.25), rgba(0,229,255,.20))" }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={8}>
            <Typography variant="h3" sx={{ fontWeight: 900 }}>
              Space.Tech EaD
            </Typography>
            <Typography sx={{ opacity: 0.9, mt: 1 }}>
              Cursos modernos de tecnologia com trilhas, progresso e experiência premium (MVP).
            </Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Stack direction="row" spacing={2} justifyContent={{ xs: "flex-start", md: "flex-end" }}>
              {user ? (
                <Button component={RouterLink} to="/app" variant="contained" startIcon={<SchoolIcon />}>
                  Meu perfil
                </Button>
              ) : (
                <Button component={RouterLink} to="/login" variant="contained" startIcon={<LoginIcon />}>
                  Entrar
                </Button>
              )}
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: "100%" }}>
            <Typography variant="h6" sx={{ mb: 2, display: "flex", gap: 1, alignItems: "center", fontWeight: 900 }}>
              <NewspaperIcon /> Notícias
            </Typography>
            <Stack spacing={2}>
              {news.map((n) => (
                <Paper key={n.id} sx={{ p: 2 }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                    <Chip size="small" label={n.tag} />
                  </Stack>
                  <Typography sx={{ fontWeight: 800 }}>{n.title}</Typography>
                  <Typography variant="body2" sx={{ opacity: 0.85 }}>
                    {n.excerpt}
                  </Typography>
                </Paper>
              ))}
            </Stack>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: "100%" }}>
            <Typography variant="h6" sx={{ mb: 2, display: "flex", gap: 1, alignItems: "center", fontWeight: 900 }}>
              <SchoolIcon /> Cursos em destaque
            </Typography>
            <Stack spacing={2}>
              {featured.map((c) => (
                <Paper key={c.id} sx={{ p: 2 }}>
                  <Typography sx={{ fontWeight: 900 }}>{c.title}</Typography>
                  <Typography variant="body2" sx={{ opacity: 0.85, mb: 1 }}>
                    {c.summary}
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                    <Chip size="small" label={c.level} />
                    <Chip size="small" label={`${c.duration_hours}h`} />
                  </Stack>
                  <Button
                    component={RouterLink}
                    to={user ? `/courses/${c.id}` : "/login"}
                    variant="outlined"
                  >
                    Ver curso
                  </Button>
                </Paper>
              ))}
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}
