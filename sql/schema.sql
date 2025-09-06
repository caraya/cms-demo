-- SQL script to create the database schema for the CMS project.

-- Drop tables if they exist to ensure a clean setup
DROP TABLE IF EXISTS content_history, content_categories, content_tags, tags, categories, content, projects CASCADE;

-- Create the 'projects' table
-- This table stores information about different projects within the CMS.
CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create the 'content' table
-- This table stores the main content entries, linked to a project.
CREATE TABLE content (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    markdown_content TEXT,
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    visibility VARCHAR(50) DEFAULT 'private' CHECK (visibility IN ('public', 'private')),
    author VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    published_at TIMESTAMPTZ
);

-- Create the 'tags' table
-- This table stores unique tags that can be applied to content.
CREATE TABLE tags (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL
);

-- Create the 'categories' table
-- This table stores unique categories for organizing content.
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL
);

-- Create the 'content_tags' junction table
-- This many-to-many relationship links content with tags.
CREATE TABLE content_tags (
    content_id INTEGER NOT NULL REFERENCES content(id) ON DELETE CASCADE,
    tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (content_id, tag_id)
);

-- Create the 'content_categories' junction table
-- This many-to-many relationship links content with categories.
CREATE TABLE content_categories (
    content_id INTEGER NOT NULL REFERENCES content(id) ON DELETE CASCADE,
    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    PRIMARY KEY (content_id, category_id)
);

-- Create the 'content_history' table
-- This table will store previous versions of content for history/revert functionality.
CREATE TABLE content_history (
    id SERIAL PRIMARY KEY,
    content_id INTEGER NOT NULL REFERENCES content(id) ON DELETE CASCADE,
    markdown_content TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create a function to automatically update the 'updated_at' timestamp
CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply the trigger to the 'projects' table
CREATE TRIGGER set_timestamp_projects
BEFORE UPDATE ON projects
FOR EACH ROW
EXECUTE PROCEDURE trigger_set_timestamp();

-- Apply the trigger to the 'content' table
CREATE TRIGGER set_timestamp_content
BEFORE UPDATE ON content
FOR EACH ROW
EXECUTE PROCEDURE trigger_set_timestamp();

-- Add some sample data for testing
INSERT INTO projects (name, description) VALUES
('My First Blog', 'A collection of my personal thoughts and articles.'),
('Company Website', 'Content for the official company website.');

INSERT INTO content (project_id, title, markdown_content, status, visibility, author) VALUES
(1, 'Welcome to My Blog', '# Hello World!\n\nThis is the first post on my new blog.', 'published', 'public', 'Admin'),
(1, 'A Post About Node.js', '## Node.js is Awesome\n\nHere are some reasons why...', 'draft', 'private', 'Admin');

INSERT INTO tags (name) VALUES ('welcome'), ('tech'), ('node.js');
INSERT INTO categories (name) VALUES ('Personal'), ('Technology');

INSERT INTO content_tags (content_id, tag_id) VALUES (1, 1), (2, 2), (2, 3);
INSERT INTO content_categories (content_id, category_id) VALUES (1, 1), (2, 2);

-- Log completion
\echo 'CMS database schema created successfully.'

