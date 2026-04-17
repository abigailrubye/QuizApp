import React, { useState } from 'react';
import { Text, View, Button, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ButtonGroup } from 'react-native-elements';

const Stack = createNativeStackNavigator();

const DATA = [
  {
    prompt: "What is Taylor Swift's 5th album?",
    type: "multiple-choice",
    choices: ["1989", "reputation", "Speak Now", "folklore"],
    correct: 0
  },
  {
    prompt: "What are Taylor Swift's cats named",
    type: "multiple-answer",
    choices: ["Olivia Benson", "Abby Stone", "Meredith Grey", "Benjamin Button"],
    correct: [0, 2, 3]
  },
  {
    prompt: "True or false: Taylor Swift's favorite number is 13",
    type: "true-false",
    choices: ["True", "False"],
    correct: 0
  }
];

const PINK = "#c2185b";
export function Question({ route, navigation }) {
  const { data, index, answers } = route.params;
  const question = data[index];

  const [selected, setSelected] = useState(
    question.type === "multiple-answer" ? [] : null
  );

  const handleSelect = (i) => {
    if (question.type === "multiple-answer") {
      if (selected.includes(i)) {
        setSelected(selected.filter(x => x !== i));
      } else {
        setSelected([...selected, i]);
      }
    } else {
      setSelected(i);
    }
  };

  const handleNext = () => {
    const newAnswers = [...answers];
    newAnswers[index] = selected;

    if (index + 1 < data.length) {
      navigation.replace("Question", {
        data,
        index: index + 1,
        answers: newAnswers
      });
    } else {
      navigation.replace("Summary", {
        data,
        answers: newAnswers
      });
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.question}>{question.prompt}</Text>

      <ButtonGroup
        testID="choices"
        buttons={question.choices}
        vertical
        onPress={handleSelect}
        selectedIndexes={
          question.type === "multiple-answer" ? selected : [selected]
        }
        selectedButtonStyle={{
          backgroundColor: PINK
        }}
      />

      <Button
        testID="next-question"
        title="Next Question"
        color={PINK}
        onPress={handleNext}
      />
    </View>
  );
}

export function Summary({ route }) {
  const { data, answers } = route.params;

  const isCorrect = (q, userAnswer) => {
    if (Array.isArray(q.correct)) {
      return JSON.stringify(q.correct.sort()) === JSON.stringify((userAnswer || []).sort());
    }
    return q.correct === userAnswer;
  };

  let score = 0;

  return (
    <View style={styles.container}>
      <Text testID="total">
        Score: {
          data.reduce((acc, q, i) => {
            if (isCorrect(q, answers[i])) {
              score++;
              return acc + 1;
            }
            return acc;
          }, 0)
        } / {data.length}
      </Text>

      {data.map((q, i) => (
        <View key={i} style={{ marginTop: 20 }}>
          <Text>{q.prompt}</Text>

          {q.choices.map((choice, idx) => {
            const userAnswer = answers[i];
            let style = {};

            if (Array.isArray(userAnswer)) {
              if (userAnswer.includes(idx) && !q.correct.includes(idx)) {
                style = styles.strike;
              }
              if (q.correct.includes(idx)) {
                style = styles.bold;
              }
            } else {
              if (idx === userAnswer && idx !== q.correct) {
                style = styles.strike;
              }
              if (idx === q.correct) {
                style = styles.bold;
              }
            }

            return (
              <Text key={idx} style={style}>
                {choice}
              </Text>
            );
          })}
        </View>
      ))}
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="Question"
          component={Question}
          initialParams={{
            data: DATA,
            index: 0,
            answers: []
          }}
        />
        <Stack.Screen name="Summary" component={Summary} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff0f5" // light pink background
  },
  question: {
    fontSize: 20,
    marginBottom: 20,
    fontWeight: "600",
    color: "#c2185b" // deep pink text
  },
  bold: {
    fontWeight: "bold",
    color: "#ad1457" // darker pink for correct answers
  },
  strike: {
    textDecorationLine: "line-through",
    color: "#999"
  }
});
