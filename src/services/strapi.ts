// @ts-ignore
const STRAPI_URL = import.meta.env.VITE_API_URL || 'http://localhost:1337';
const API_URL = `${STRAPI_URL}/api`;

console.log('🚀 API Configurada em:', API_URL);
if (STRAPI_URL.includes('localhost')) {
    console.warn('⚠️ ATENÇÃO: O App ainda está tentando usar o localhost!');
}

// Helper to build full media URL
export function getStrapiMediaUrl(url: string | null | undefined): string | null {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `${STRAPI_URL}${url}`;
}

// Generic fetch wrapper
async function strapiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const url = `${API_URL}${endpoint}`;
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...((options.headers as Record<string, string>) || {}),
    };

    const token = localStorage.getItem('strapi_jwt');
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(url, { ...options, headers });

    if (!res.ok) {
        const error = await res.json().catch(() => ({ message: res.statusText }));
        throw new Error(error?.error?.message || error?.message || 'Erro na requisição');
    }

    return res.json();
}

// ─── AUTH ──────────────────────────────────────────────

export async function strapiLogin(identifier: string, password: string) {
    const data = await strapiRequest<{ jwt: string; user: any }>('/auth/local', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
    });
    localStorage.setItem('strapi_jwt', data.jwt);
    return data;
}

export async function strapiRegister(username: string, email: string, password: string, role_type: string) {
    const payload = { username, email, password, role_type };
    console.log('📝 Tentando registrar com:', payload);

    const response = await fetch(`${API_URL}/auth/local/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
        console.error('❌ Erro no Strapi:', data);
        const message = data.error?.message || 'Erro ao criar conta';
        const details = data.error?.details?.errors ?
            JSON.stringify(data.error.details.errors) :
            (data.error?.details ? JSON.stringify(data.error.details) : '');
        throw new Error(`${message} ${details}`);
    }

    if (data.jwt) {
        localStorage.setItem('strapi_jwt', data.jwt);
    }
    return data;
}

// Function to register a new user from the Trainer's dashboard without logging the trainer out
export async function createStudentUser(username: string, email: string, password: string) {
    const data = await strapiRequest<{ jwt: string; user: any }>('/auth/local/register', {
        method: 'POST',
        body: JSON.stringify({ username, email, password }),
    });
    // Do NOT set localStorage here
    return data;
}

export function strapiLogout() {
    localStorage.removeItem('strapi_jwt');
}

export function getStrapiToken(): string | null {
    return localStorage.getItem('strapi_jwt');
}

// ─── MUSCLE GROUPS ────────────────────────────────────

export async function fetchMuscleGroups() {
    const res = await strapiRequest<{ data: any[] }>('/muscle-groups');
    return res.data;
}

export async function createMuscleGroup(name: string) {
    const res = await strapiRequest<{ data: any }>('/muscle-groups', {
        method: 'POST',
        body: JSON.stringify({ data: { Musculo: name } }),
    });
    return res.data;
}

// ─── EXERCISES ────────────────────────────────────────

export async function fetchExercises(filters?: { muscleGroup?: string; search?: string }) {
    let query = '/exercises?populate=muscle_group&sort=Name:asc';

    if (filters?.muscleGroup) {
        query += `&filters[muscle_group][Musculo][$eq]=${encodeURIComponent(filters.muscleGroup)}`;
    }
    if (filters?.search) {
        query += `&filters[Name][$containsi]=${encodeURIComponent(filters.search)}`;
    }

    const res = await strapiRequest<{ data: any[] }>(query);
    return res.data;
}

export async function fetchExercise(id: number) {
    const res = await strapiRequest<{ data: any }>(`/exercises/${id}?populate=muscle_group`);
    return res.data;
}

export async function createExercise(data: {
    name: string;
    videoUrl?: string;
    description?: string;
    muscle_group?: number | null;
}) {
    const payload: any = {
        Name: data.name,
        videoUrl: data.videoUrl,
        description: data.description,
    };
    if (data.muscle_group) payload.muscle_group = data.muscle_group;

    const res = await strapiRequest<{ data: any }>('/exercises', {
        method: 'POST',
        body: JSON.stringify({ data: payload }),
    });
    return res.data;
}

export async function updateExercise(id: number, data: {
    name?: string;
    videoUrl?: string;
    description?: string;
    muscle_group?: number | null;
}) {
    const payload: any = {};
    if (data.name !== undefined) payload.Name = data.name;
    if (data.videoUrl !== undefined) payload.videoUrl = data.videoUrl;
    if (data.description !== undefined) payload.description = data.description;
    if (data.muscle_group !== undefined) payload.muscle_group = data.muscle_group;

    const res = await strapiRequest<{ data: any }>(`/exercises/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ data: payload }),
    });
    return res.data;
}

export async function deleteExercise(id: number) {
    await strapiRequest(`/exercises/${id}`, { method: 'DELETE' });
}

// ─── STUDENTS ─────────────────────────────────────────

export async function fetchStudents(filters?: { active?: boolean; search?: string }) {
    let query = '/students?populate=avatar&sort=name:asc';

    if (filters?.active !== undefined) {
        query += `&filters[active][$eq]=${filters.active}`;
    }
    if (filters?.search) {
        query += `&filters[name][$containsi]=${encodeURIComponent(filters.search)}`;
    }

    const res = await strapiRequest<{ data: any[] }>(query);
    return res.data;
}

export async function fetchStudent(id: number) {
    const res = await strapiRequest<{ data: any }>(`/students/${id}?populate=avatar,workouts`);
    return res.data;
}

export async function createStudent(data: {
    name: string;
    email: string;
    telephone?: number;
    birthDate?: string;
    active?: boolean;
    users_permissions_user?: number | null;
}) {
    const payload = { ...data };
    if (!payload.users_permissions_user) {
        delete payload.users_permissions_user;
    }
    const res = await strapiRequest<{ data: any }>('/students', {
        method: 'POST',
        body: JSON.stringify({ data: payload }),
    });
    return res.data;
}

export async function updateStudent(id: number, data: Partial<{
    name: string;
    email: string;
    telephone: number;
    birthDate: string;
    active: boolean;
}>) {
    const res = await strapiRequest<{ data: any }>(`/students/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ data }),
    });
    return res.data;
}

export async function deleteStudent(id: number) {
    await strapiRequest(`/students/${id}`, { method: 'DELETE' });
}

// ─── WORKOUTS ─────────────────────────────────────────

export async function fetchWorkouts(filters?: { studentId?: number; dayOfWeek?: string }) {
    let query = '/workouts?populate=student,workout_items.exercise.muscle_group&sort=day_of_week:asc';

    if (filters?.studentId) {
        query += `&filters[student][id][$eq]=${filters.studentId}`;
    }
    if (filters?.dayOfWeek) {
        query += `&filters[day_of_week][$eq]=${encodeURIComponent(filters.dayOfWeek)}`;
    }

    const res = await strapiRequest<{ data: any[] }>(query);
    return res.data;
}

export async function fetchWorkout(id: number) {
    const res = await strapiRequest<{ data: any }>(
        `/workouts/${id}?populate=student,workout_items.exercise.muscle_group`
    );
    return res.data;
}

export async function createWorkout(data: {
    name: string;
    day_of_week: string;
    level: string;
    notes?: string;
    student: number;
}) {
    const res = await strapiRequest<{ data: any }>('/workouts', {
        method: 'POST',
        body: JSON.stringify({ data }),
    });
    return res.data;
}

export async function updateWorkout(id: number, data: Partial<{
    name: string;
    day_of_week: string;
    level: string;
    notes: string;
    student: number;
}>) {
    const res = await strapiRequest<{ data: any }>(`/workouts/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ data }),
    });
    return res.data;
}

export async function deleteWorkout(id: number) {
    await strapiRequest(`/workouts/${id}`, { method: 'DELETE' });
}

// ─── WORKOUT ITEMS ────────────────────────────────────

export async function createWorkoutItem(data: {
    series: number;
    repeticoes: string;
    descanso: number;
    workout: number;
    exercise: number;
}) {
    const res = await strapiRequest<{ data: any }>('/workout-items', {
        method: 'POST',
        body: JSON.stringify({ data }),
    });
    return res.data;
}

export async function updateWorkoutItem(id: number, data: Partial<{
    series: number;
    repeticoes: string;
    descanso: number;
}>) {
    const res = await strapiRequest<{ data: any }>(`/workout-items/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ data }),
    });
    return res.data;
}

export async function deleteWorkoutItem(id: number) {
    await strapiRequest(`/workout-items/${id}`, { method: 'DELETE' });
}

// ─── MEDIA UPLOAD ─────────────────────────────────────

export async function uploadMedia(file: File) {
    const formData = new FormData();
    formData.append('files', file);

    const token = getStrapiToken();
    const headers: Record<string, string> = {};
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        headers,
        body: formData,
    });

    if (!res.ok) throw new Error('Erro ao fazer upload');
    const data = await res.json();
    return data[0]; // Returns the first uploaded file
}
