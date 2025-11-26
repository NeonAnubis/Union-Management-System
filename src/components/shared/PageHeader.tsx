'use client';

import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  heroImage?: string;
  heroAlt?: string;
}

export function PageHeader({ title, subtitle, actions, heroImage, heroAlt }: PageHeaderProps) {
  if (heroImage) {
    return (
      <div className="mb-6 relative rounded-xl overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt={heroAlt || title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/40" />
        </div>
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between p-6 min-h-[140px]">
          <div>
            <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">{title}</h1>
            {subtitle && (
              <p className="text-muted-foreground mt-1">{subtitle}</p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">{title}</h1>
        {subtitle && (
          <p className="text-muted-foreground mt-1">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
