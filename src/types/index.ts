export interface Category {
  _id: string;
  name: string;
  slug: string;
  color?: string;
}

export interface Department {
  _id: string;
  name: string;
  code: string;
}

export interface Notice {
  _id: string;
  title: string;
  content: string;
  category: Category | string;
  department: Department | string;
  postedBy: { _id: string; name: string; role: string } | string;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  notice: string;                                 // id of the notice it belongs to
  author: { _id: string; name: string } | string; // full author, or just their id
  text: string;
  createdAt: string;
}

export interface Bookmark {
  _id: string;
  notice: Notice; // the saved notice
  createdAt: string;
}
