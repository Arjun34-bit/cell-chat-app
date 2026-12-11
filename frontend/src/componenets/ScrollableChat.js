import ScrollableFeed from "react-scrollable-feed";
import { ChatState } from "../Context/ChatProvider";
import { isSameUser } from "../config/ChatLogics";
import { Avatar } from "@chakra-ui/avatar";
import { Box, Text } from "@chakra-ui/react";

const ScrollableChat = ({ messages }) => {
  const { user } = ChatState();

  const timeCode = (timestamp) => {
    // const splitTime = timestamp.split(".");
    // const time = splitTime[0].split("T");
    // const fTime = time[1].slice(0, 5);
    // return fTime;

    const utcTime = new Date(timestamp); // Adjust the date and time as needed

    utcTime.setTime(
      utcTime.getTime() + utcTime.getTimezoneOffset() * 60 * 1000
    );

    const timeDifference = 5.5 * 60 * 60 * 1000; // 5 hours and 30 minutes in milliseconds

    const istTime = new Date(utcTime.getTime() + timeDifference);

    const formattedIstTime = istTime.toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
    });

    return formattedIstTime;
  };

  return (
    <ScrollableFeed>
      {/* <Box display={"flex"} textAlign={"center"} justifyContent={"center"}>
        <Box
          bgColor={"blue.500"}
          mt={1}
          fontSize={{ base: 9, md: 15 }}
          color={"white"}
          width={{ base: "35%", md: "45%" }}
          borderRadius={"10px"}
        >
          Hi, Cell &rarr; Encrypted_Text &rarr; Hi, Cell
        </Box>
      </Box> */}

      {messages &&
        messages.map((m, i) => {
          const isOwnMessage = m.sender._id === user._id;
          const isFirstFromSender = !isSameUser(messages, m, i);

          return (
            <Box
              key={m?._id}
              display="flex"
              justifyContent={isOwnMessage ? "flex-end" : "flex-start"}
              mt={isFirstFromSender ? 3 : 1}
              px={{ base: 3, md: 6 }}
              py={0.5}
            >
              <Box
                display="flex"
                flexDirection="column"
                alignItems={isOwnMessage ? "flex-end" : "flex-start"}
                maxW="75%"
              >
                {isFirstFromSender && (
                  <Box
                    display="flex"
                    alignItems="center"
                    gap={2}
                    mb={1}
                  >
                    <Avatar
                      size="xs"
                      name={m.sender.name}
                      src={m.sender.pic}
                      aria-label={`${m.sender.name} avatar`}
                    />
                    <Text fontSize="12px" fontWeight="700" color="#475569">
                      {m.sender.name}
                    </Text>
                  </Box>
                )}
                <Box
                  bg={isOwnMessage ? "#4338CA" : "#F1F5F9"}
                  color={isOwnMessage ? "white" : "#0F172A"}
                  borderRadius={isOwnMessage ? "14px 14px 4px 14px" : "14px 14px 14px 4px"}
                  px={4}
                  py={2.5}
                  boxShadow="0 1px 2px rgba(15,23,42,.06)"
                >
                  <span className="message-content" style={{ lineHeight: 1.5 }}>{m.content}</span>
                  <sub style={{ paddingLeft: "8px", fontSize: "10px", opacity: 0.72, whiteSpace: "nowrap" }}>
                    {timeCode(m?.createdAt)}
                  </sub>
                </Box>
              </Box>
            </Box>
          );
        })}
    </ScrollableFeed>
  );
};

export default ScrollableChat;
