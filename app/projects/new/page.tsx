import ProjectForm from "@/components/projects/ProjectForm";

export default function NewProjectPage() {
  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="page-title">Nouveau projet</h1>
        <p className="page-subtitle">
          Renseignez les informations pour créer un nouveau projet.
        </p>
      </div>
      <ProjectForm />
    </div>
  );
}
