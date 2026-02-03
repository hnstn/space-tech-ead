from django.core.management.base import BaseCommand
from lms.models import News, Course, Module, Lesson

class Command(BaseCommand):
    help = "Cria dados demo (noticias, cursos, modulos, aulas) se o banco estiver vazio."

    def handle(self, *args, **options):
        if Course.objects.exists():
            self.stdout.write(self.style.WARNING("Já existem cursos. Seed ignorado."))
            return

        News.objects.create(
            title="Bem-vindo à Space.Tech EaD",
            excerpt="Cursos modernos de tecnologia com trilhas, progresso e experiência premium.",
            tag="Novidade",
        )
        News.objects.create(
            title="Trilhas: Dev, Dados e Segurança",
            excerpt="Escolha uma trilha e avance com metas e aulas concluídas.",
            tag="Trilhas",
        )

        c1 = Course.objects.create(
            title="Python Moderno: Fundamentos",
            summary="Aprenda Python com boas práticas, organização de projeto e base sólida.",
            level="Iniciante",
            duration_hours=12,
            featured=True,
        )
        c2 = Course.objects.create(
            title="APIs Profissionais com Django REST Framework",
            summary="Construa APIs seguras, bem documentadas e prontas para produção.",
            level="Intermediário",
            duration_hours=14,
            featured=True,
        )

        m11 = Module.objects.create(course=c1, title="Introdução e Ambiente", order=1)
        Lesson.objects.create(module=m11, title="Boas-vindas e objetivos", order=1, content="Conteúdo MVP")
        Lesson.objects.create(module=m11, title="Ambiente, venv e dependências", order=2, content="Conteúdo MVP")

        m12 = Module.objects.create(course=c1, title="Python na prática", order=2)
        Lesson.objects.create(module=m12, title="Tipos, funções e coleções", order=1, content="Conteúdo MVP")
        Lesson.objects.create(module=m12, title="Boas práticas e estrutura", order=2, content="Conteúdo MVP")

        m21 = Module.objects.create(course=c2, title="DRF Essencial", order=1)
        Lesson.objects.create(module=m21, title="Serializers e Views", order=1, content="Conteúdo MVP")
        Lesson.objects.create(module=m21, title="Auth JWT e permissões", order=2, content="Conteúdo MVP")

        m22 = Module.objects.create(course=c2, title="Produção", order=2)
        Lesson.objects.create(module=m22, title="CORS/CSRF e segurança", order=1, content="Conteúdo MVP")
        Lesson.objects.create(module=m22, title="Deploy e observabilidade", order=2, content="Conteúdo MVP")

        self.stdout.write(self.style.SUCCESS("Seed demo criado com sucesso!"))
