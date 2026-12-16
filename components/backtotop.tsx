"use client";

import { useWindowScroll } from "@mantine/hooks";
import { Button, Transition, rem, Text } from "@mantine/core";
import { IconArrowUp } from "@tabler/icons-react";
import styles from "@/styles/homepage.module.css";

const BackToTop: React.FC = () => {
  const [scroll, scrollTo] = useWindowScroll();

  return (
    <div className={styles.backToTop}>
      <Transition transition="slide-up" mounted={scroll.y > 0}>
        {(transitionStyles) => (
          <Button
            leftSection={
              <IconArrowUp
                style={{ width: rem(16), height: rem(16), color: "#242424" }}
              />
            }
            style={{ ...transitionStyles, color: "#242424" }}
            onClick={() => scrollTo({ y: 0 })}
          >
            <Text style={{ padding: 0 }}>Back to top</Text>
          </Button>
        )}
      </Transition>
    </div>
  );
};

export default BackToTop;
