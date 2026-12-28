function CaseStudyFacts({ project }) {
  const facts = [
    ['Client', project.client],
    ['Role', project.studioRole],
    ['Tools', project.tools?.join(', ')],
    ['Location', project.location],
    ['Stage', project.status],
    ['Typology', project.typology || project.category],
    ['Area', project.area],
    ['Designer', project.architect || project.designTeam],
    ['Year', project.year]
  ].filter(([, value]) => value);

  return (
    <dl className="grid gap-6 sm:grid-cols-2">
      {facts.map(([label, value]) => (
        <div key={label} className="border-t border-charcoal/15 pt-5 dark:border-ivory/15">
          <dt className="eyebrow text-[0.68rem]">{label}</dt>
          <dd className="mt-3 text-base font-semibold leading-7 text-charcoal dark:text-ivory">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default CaseStudyFacts;
