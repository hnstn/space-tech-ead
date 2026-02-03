import { Container, Paper, Typography, Stack } from "@mui/material";
import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import { loginWithGoogle } from "../app/auth";

export default function Login() {
  const nav = useNavigate();

  return (
    <Container maxWidth="sm" sx={{ mt: 10, mb: 6 }}>
      <Paper sx={{ p: 4 }}>
        <Stack spacing={2} alignItems="center">
          <Typography variant="h5" sx={{ fontWeight: 900 }}>
            Entrar na Space.Tech EaD
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8, textAlign: "center" }}>
            Acesse com Google para ver seus cursos e progresso.
          </Typography>

          <GoogleLogin
            onSuccess={async (res) => {
              if (!res.credential) return;
              await loginWithGoogle(res.credential);
              nav("/app");
            }}
            onError={() => alert("Falha ao autenticar com Google")}
          />
        </Stack>
      </Paper>
    </Container>
  );
}
