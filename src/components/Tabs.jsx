function Tabs({ sections, activeSection, onSectionChange }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {sections.map((section) => (
        <button
          key={section.id}
          type="button"
          onClick={() => onSectionChange(section.id)}
          className={`tab-button ${activeSection === section.id ? 'active' : ''}`}
        >
          {section.label}
        </button>
      ))}
    </div>
  )
}

export default Tabs
