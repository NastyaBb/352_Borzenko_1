export interface WordCard {
  id: string;
  foreign: string;
  translation: string;
  memorized: boolean;
}

export interface Topic {
  id: string;
  name: string;
  description: string;
  colorIndex: number;
  cards: WordCard[];
  createdAt: string;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

export function createCard(foreign: string, translation: string): WordCard {
  return {
    id: generateId(),
    foreign,
    translation,
    memorized: false,
  };
}

export function createTopic(name: string, description: string, colorIndex: number, cards: WordCard[]): Topic {
  return {
    id: generateId(),
    name,
    description,
    colorIndex,
    cards,
    createdAt: new Date().toISOString(),
  };
}

export const defaultTopics: Topic[] = [
  createTopic('Привітання', 'Базові фрази привітання та прощання', 0, [
    createCard('Hello', 'Привіт'),
    createCard('Goodbye', 'До побачення'),
    createCard('Good morning', 'Доброго ранку'),
    createCard('Good evening', 'Доброго вечора'),
    createCard('Good night', 'Доброї ночі'),
    createCard('How are you?', 'Як справи?'),
    createCard('Nice to meet you', 'Приємно познайомитись'),
    createCard('See you later', 'До зустрічі'),
    createCard('Welcome', 'Ласкаво просимо'),
    createCard('Thank you', 'Дякую'),
    createCard('Please', 'Будь ласка'),
    createCard('Excuse me', 'Вибачте'),
  ]),
  createTopic('Їжа та напої', 'Назви продуктів та страв', 1, [
    createCard('Water', 'Вода'),
    createCard('Bread', 'Хліб'),
    createCard('Milk', 'Молоко'),
    createCard('Cheese', 'Сир'),
    createCard('Apple', 'Яблуко'),
    createCard('Coffee', 'Кава'),
    createCard('Tea', 'Чай'),
    createCard('Chicken', 'Курка'),
    createCard('Rice', 'Рис'),
    createCard('Egg', 'Яйце'),
    createCard('Sugar', 'Цукор'),
    createCard('Salt', 'Сіль'),
    createCard('Butter', 'Масло'),
    createCard('Fish', 'Риба'),
  ]),
  createTopic('Подорожі', 'Слова для подорожей та транспорту', 2, [
    createCard('Airport', 'Аеропорт'),
    createCard('Train', 'Потяг'),
    createCard('Bus', 'Автобус'),
    createCard('Ticket', 'Квиток'),
    createCard('Hotel', 'Готель'),
    createCard('Map', 'Карта'),
    createCard('Passport', 'Паспорт'),
    createCard('Luggage', 'Багаж'),
    createCard('Flight', 'Рейс'),
    createCard('Station', 'Станція'),
    createCard('Taxi', 'Таксі'),
    createCard('Journey', 'Подорож'),
  ]),
  createTopic('Сім\'я', 'Члени родини та стосунки', 3, [
    createCard('Mother', 'Мати'),
    createCard('Father', 'Батько'),
    createCard('Sister', 'Сестра'),
    createCard('Brother', 'Брат'),
    createCard('Grandmother', 'Бабуся'),
    createCard('Grandfather', 'Дідусь'),
    createCard('Daughter', 'Дочка'),
    createCard('Son', 'Син'),
    createCard('Wife', 'Дружина'),
    createCard('Husband', 'Чоловік'),
    createCard('Uncle', 'Дядько'),
    createCard('Aunt', 'Тітка'),
  ]),
  createTopic('Кольори', 'Основні кольори', 4, [
    createCard('Red', 'Червоний'),
    createCard('Blue', 'Синій'),
    createCard('Green', 'Зелений'),
    createCard('Yellow', 'Жовтий'),
    createCard('Black', 'Чорний'),
    createCard('White', 'Білий'),
    createCard('Orange', 'Помаранчевий'),
    createCard('Purple', 'Фіолетовий'),
    createCard('Pink', 'Рожевий'),
    createCard('Brown', 'Коричневий'),
    createCard('Grey', 'Сірий'),
  ]),
  createTopic('Тварини', 'Назви тварин', 5, [
    createCard('Dog', 'Собака'),
    createCard('Cat', 'Кіт'),
    createCard('Bird', 'Птах'),
    createCard('Horse', 'Кінь'),
    createCard('Fish', 'Риба'),
    createCard('Rabbit', 'Кролик'),
    createCard('Bear', 'Ведмідь'),
    createCard('Wolf', 'Вовк'),
    createCard('Fox', 'Лисиця'),
    createCard('Lion', 'Лев'),
    createCard('Elephant', 'Слон'),
    createCard('Monkey', 'Мавпа'),
  ]),
  createTopic('Погода', 'Погодні явища та пори року', 6, [
    createCard('Sun', 'Сонце'),
    createCard('Rain', 'Дощ'),
    createCard('Snow', 'Сніг'),
    createCard('Wind', 'Вітер'),
    createCard('Cloud', 'Хмара'),
    createCard('Storm', 'Буря'),
    createCard('Spring', 'Весна'),
    createCard('Summer', 'Літо'),
    createCard('Autumn', 'Осінь'),
    createCard('Winter', 'Зима'),
    createCard('Temperature', 'Температура'),
    createCard('Fog', 'Туман'),
  ]),
  createTopic('Професії', 'Назви професій та занять', 7, [
    createCard('Doctor', 'Лікар'),
    createCard('Teacher', 'Вчитель'),
    createCard('Engineer', 'Інженер'),
    createCard('Lawyer', 'Адвокат'),
    createCard('Chef', 'Кухар'),
    createCard('Driver', 'Водій'),
    createCard('Nurse', 'Медсестра'),
    createCard('Pilot', 'Пілот'),
    createCard('Writer', 'Письменник'),
    createCard('Artist', 'Художник'),
    createCard('Musician', 'Музикант'),
    createCard('Police officer', 'Поліцейський'),
  ]),
];
