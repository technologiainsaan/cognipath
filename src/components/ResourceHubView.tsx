import React, { useState } from 'react';
import {
  BookOpen,
  Video,
  FileText,
  Book,
  Globe,
  Zap,
  ExternalLink,
  Search,
  Filter,
  Layers,
  Sparkles,
} from 'lucide-react';
import { Roadmap, LearningResource } from '../types';

interface ResourceHubViewProps {
  roadmap: Roadmap;
}

export const ResourceHubView: React.FC<ResourceHubViewProps> = ({ roadmap }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');

  // Collect all resources from all tasks
  const allResources: Array<LearningResource & { stageTitle: string; taskTitle: string }> = [];

  roadmap.stages.forEach((stage) => {
    stage.weeks.forEach((week) => {
      week.days.forEach((day) => {
        day.tasks.forEach((task) => {
          (task.resources || []).forEach((res) => {
            allResources.push({
              ...res,
              stageTitle: stage.title,
              taskTitle: task.title,
            });
          });
        });
      });
    });
  });

  const filteredResources = allResources.filter((res) => {
    const matchesQuery =
      res.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.taskTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.stageTitle.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'all' || res.type === selectedType;
    return matchesQuery && matchesType;
  });

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="w-4 h-4 text-rose-500" />;
      case 'book':
        return <Book className="w-4 h-4 text-amber-500" />;
      case 'article':
        return <FileText className="w-4 h-4 text-sky-500" />;
      case 'interactive':
        return <Zap className="w-4 h-4 text-purple-500" />;
      default:
        return <Globe className="w-4 h-4 text-emerald-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <BookOpen className="w-4 h-4" />
            <span>Curated Knowledge Base</span>
          </div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
            Learning Resources & Documentation
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Handpicked official guides, video courses, interactive playgrounds, and books for{' '}
            <strong>{roadmap.topic}</strong>.
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs text-zinc-500 block">Total Curated Links</span>
          <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
            {allResources.length} Materials
          </span>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search resources, topics, or lessons..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto no-scrollbar">
          {['all', 'article', 'video', 'book', 'interactive'].map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors whitespace-nowrap ${
                selectedType === type
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Resource Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredResources.map((res, idx) => (
          <a
            key={idx}
            href={res.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-indigo-500 dark:hover:border-indigo-500 transition-all group flex flex-col justify-between shadow-xs hover:shadow-md"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                  {getResourceIcon(res.type)}
                  {res.type}
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-indigo-600 transition-colors" />
              </div>

              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2">
                {res.title}
              </h3>

              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2">
                Lesson: {res.taskTitle}
              </p>
            </div>

            <div className="pt-3 mt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-[10px] text-zinc-400">
              <span className="truncate max-w-[180px]">{res.stageTitle}</span>
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                Explore Resource →
              </span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};
